const { URL } = require('url');
const { OrderStatus, userRoles } = require('../../config/constant');
const orderDetailSvc = require('../order-details/order-detail.service');
const orderService = require('./order.service');
const { buildEsewaPayload, verifyEsewaTransaction, esewaConfig } = require('../../service/esewa.service');
const ProductModel = require('../product/product.model');

const STATUS_ALIAS = {
  pending: OrderStatus.PENDING,
  processing: OrderStatus.PENDING,
  'to-ship': OrderStatus.PENDING,
  confirmed: OrderStatus.CONFIRMED,
  shipped: OrderStatus.CONFIRMED,
  'on-the-way': OrderStatus.CONFIRMED,
  delivered: OrderStatus.COMPLETED,
  completed: OrderStatus.COMPLETED,
  cancelled: OrderStatus.CANCELLED,
};

const normalizeStatus = (value) => {
  if (!value) return null;
  const key = String(value).toLowerCase();
  if (Object.values(OrderStatus).includes(key)) {
    return key;
  }
  return STATUS_ALIAS[key] || null;
};

const redirectToClient = (res, targetUrl, params = {}) => {
  if (!targetUrl) {
    return false;
  }
  try {
    const destination = new URL(targetUrl);
    Object.entries(params).forEach(([key, value]) => {
      if (typeof value !== 'undefined' && value !== null) {
        destination.searchParams.set(key, String(value));
      }
    });
    res.redirect(destination.toString());
    return true;
  } catch (error) {
    console.error('Invalid eSewa redirect URL:', targetUrl, error.message);
    return false;
  }
};

class OrderController {
  async checkout(req, res, next) {
    try {
      const { cartIds, paymentMethod = 'cod' } = req.body;
      const loggedInUser = req.user;

      const { data: cartItems } = await orderDetailSvc.getAllRowByFilter(
        {
          _id: { $in: cartIds },
          buyer: loggedInUser._id,
          order: { $eq: null },
          status: OrderStatus.PENDING,
        },
        { page: 1, limit: cartIds.length }
      );

      if (!cartItems || cartItems.length === 0) {
        throw {
          code: 422,
          message: 'Cart items not found.',
          status: 'CART_ITEMS_NOT_FOUND',
        };
      }

      if (cartItems.length !== cartIds.length) {
        throw {
          code: 422,
          message: 'Some cart items not found.',
          status: 'CART_ITEMS_MISMATCH',
        };
      }

      // Stock check (server-side safety)
      const stockIssues = [];
      cartItems.forEach((item) => {
        const available = Number(item?.product?.stock ?? 0);
        const requested = Number(item?.quantity ?? 0);
        if (!Number.isFinite(requested) || requested <= 0) {
          stockIssues.push({ cartId: item?._id, productId: item?.product?._id, requested, available, reason: 'INVALID_QUANTITY' });
          return;
        }
        if (!Number.isFinite(available) || available <= 0) {
          stockIssues.push({ cartId: item?._id, productId: item?.product?._id, requested, available, reason: 'OUT_OF_STOCK' });
          return;
        }
        if (requested > available) {
          stockIssues.push({ cartId: item?._id, productId: item?.product?._id, requested, available, reason: 'INSUFFICIENT_STOCK' });
        }
      });

      if (stockIssues.length) {
        throw {
          code: 422,
          message: 'Some items exceed available stock.',
          status: 'INSUFFICIENT_STOCK',
          details: stockIssues,
        };
      }

      // Decrement stock atomically for each product.
      // NOTE: Without DB transactions, we do a best-effort rollback if any decrement fails.
      const decremented = [];
      try {
        for (const item of cartItems) {
          const productId = item.product._id;
          const qty = Number(item.quantity);

          const updated = await ProductModel.findOneAndUpdate(
            { _id: productId, stock: { $gte: qty } },
            { $inc: { stock: -qty } },
            { new: true }
          );

          if (!updated) {
            throw {
              code: 422,
              message: 'Stock changed while checking out. Please refresh your cart and try again.',
              status: 'STOCK_CHANGED',
              details: { productId, requested: qty }
            };
          }

          decremented.push({ productId, qty });
        }
      } catch (e) {
        // Rollback previously decremented items
        if (decremented.length) {
          await Promise.allSettled(
            decremented.map(({ productId, qty }) =>
              ProductModel.updateOne({ _id: productId }, { $inc: { stock: qty } })
            )
          );
        }
        throw e;
      }

      const orderObj = await orderService.placeOrder(loggedInUser, cartItems, paymentMethod);
      await orderDetailSvc.associateOrderToDetail(cartItems, orderObj);

      const payload = { order: orderObj };
      if (paymentMethod === 'esewa') {
        payload.esewa = buildEsewaPayload(orderObj);
      }

      res.status(200).json({
        success: true,
        message: 'Order placed successfully.',
        data: payload,
      });
    } catch (exception) {
      next(exception);
    }
  }

  async getOrders(req, res, next) {
    try {
      const { page = 1, limit = 10, status } = req.query;
      const filter = {};
      const normalizedStatus = normalizeStatus(status);
      if (normalizedStatus) {
        filter.status = normalizedStatus;
      }

      if (req.user.role === userRoles.CUSTOMER) {
        filter.buyer = req.user._id;
      } else if (req.user.role === userRoles.SELLER) {
        filter.createdBy = req.user._id;
      }

      const response = await orderService.listOrders(filter, { page, limit });

      res.json({
        success: true,
        message: 'Orders fetched successfully.',
        data: response.data,
        pagination: response.pagination,
      });
    } catch (exception) {
      next(exception);
    }
  }

  async handleEsewaSuccess(req, res, next) {
    try {
      const { oid, amt, refId } = req.query;
      if (!oid || !amt || !refId) {
        throw {
          code: 400,
          message: 'Missing transaction parameters.',
          status: 'ESEWA_INVALID_RESPONSE',
        };
      }

      await verifyEsewaTransaction({ amt, refId, pid: oid });
      await orderService.markPaymentSuccess(oid, refId);
      if (!redirectToClient(res, esewaConfig.customerSuccessRedirect, { status: 'success', orderCode: oid })) {
        res
          .status(200)
          .send('<h2>eSewa payment verified</h2><p>You can close this tab and return to the application.</p>');
      }
    } catch (exception) {
      next(exception);
    }
  }

  async handleEsewaFailure(req, res, next) {
    try {
      const { oid } = req.query;
      if (oid) {
        await orderService.markPaymentFailure(oid);
      }
      if (!redirectToClient(res, esewaConfig.customerFailureRedirect, { status: 'failed', orderCode: oid })) {
        res
          .status(400)
          .send('<h2>eSewa payment failed or was cancelled.</h2><p>Please try again.</p>');
      }
    } catch (exception) {
      next(exception);
    }
  }
}

module.exports = new OrderController();
