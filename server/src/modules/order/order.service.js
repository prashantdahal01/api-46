const OrderModel = require('./order.model');
const { rendomStringGenerate } = require('../../utilities/helpers');
const { OrderStatus } = require('../../config/constant');

class OrderService {
  async placeOrder(loggedInUser, cartItems, paymentMethod = 'cod') {
    try {
      const order = {
        buyer: loggedInUser._id,
        orderCode: rendomStringGenerate(15),
        subTotal: 0,
        discount: 0,
        vat: 0,
        total: 0,
        status: OrderStatus.PENDING,
        isPaid: false,
        createdBy: loggedInUser._id,
        paymentMethod,
      };

      cartItems.forEach(od => {
        const itemSubTotal = od.quantity * od.product.afterDiscount;
        order.subTotal += itemSubTotal + od.deliveryCharge;
        od.unitPrice = od.product.afterDiscount;
        od.subTotal = itemSubTotal;
        od.total = itemSubTotal + od.deliveryCharge;
      });

      order.vat = (order.subTotal - order.discount) * 0.13;
      order.total = order.subTotal - order.discount + order.vat;

      const orderObj = new OrderModel(order);
      return await orderObj.save();
    } catch (exception) {
      throw exception;
    }
  }

  async associateOrderToDetail(cartItems, orderObj) {
    try {
      const updateTasks = cartItems.map(od => {
        od.order = orderObj._id;
        od.status = orderObj.status || OrderStatus.PENDING;
        return od.save();
      });
      await Promise.allSettled(updateTasks);
    } catch (exception) {
      throw exception;
    }
  }

  async listOrders(filter = {}, query = {}) {
    try {
      const page = Number(query.page) || 1;
      const limit = Number(query.limit) || 10;
      const skip = (page - 1) * limit;

      const [data, total] = await Promise.all([
        OrderModel.find(filter)
          .populate('buyer', ['_id', 'name', 'email'])
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        OrderModel.countDocuments(filter),
      ]);

      return {
        data,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)) || 1,
        },
      };
    } catch (exception) {
      throw exception;
    }
  }

  async markPaymentSuccess(orderCode, reference) {
    return OrderModel.findOneAndUpdate(
      { orderCode },
      {
        isPaid: true,
        status: OrderStatus.CONFIRMED,
        paymentReference: reference,
        updatedAt: new Date(),
      },
      { new: true }
    );
  }

  async markPaymentFailure(orderCode) {
    return OrderModel.findOneAndUpdate(
      { orderCode },
      {
        isPaid: false,
        status: OrderStatus.CANCELLED,
        paymentReference: null,
        updatedAt: new Date(),
      },
      { new: true }
    );
  }
}

module.exports = new OrderService();
