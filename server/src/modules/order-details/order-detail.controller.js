const { OrderStatus, Status } = require("../../config/constant");
const { productService } = require("../product/product.service");
const orderDetailSvc = require("./order-detail.service");

class OrderDetailController {
  //  ADD TO CART
  async addToCart(req, res, next) {
    try {
      const { product, quantity } = req.body;
      const loggedInUser = req.user;

      const productDetail = await productService.getSingleRowByFilter({
        _id: product,
        status: Status.Active
      });

      if (!productDetail) {
        throw {
          code: 422,
          message: "Product does not exist.",
          status: "PRODUCT_NOT_FOUND"
        };
      }

      const requestedQuantity = Number(quantity);
      const availableStock = Number(productDetail.stock ?? 0);
      if (!Number.isFinite(requestedQuantity) || requestedQuantity <= 0) {
        throw {
          code: 422,
          message: "Quantity must be a positive number.",
          status: "INVALID_QUANTITY"
        };
      }

      if (availableStock <= 0) {
        throw {
          code: 422,
          message: "Product is out of stock.",
          status: "OUT_OF_STOCK"
        };
      }

      if (requestedQuantity > availableStock) {
        throw {
          code: 422,
          message: `Only ${availableStock} item(s) available in stock.`,
          status: "INSUFFICIENT_STOCK",
          details: {
            requested: requestedQuantity,
            available: availableStock
          }
        };
      }

      const unitPrice = productDetail.afterDiscount;
      const subTotal = unitPrice * quantity;
      const deliveryCharge = 10000;
      const total = subTotal + deliveryCharge;

      const currentItem = {
        order: null,
        buyer: loggedInUser._id,
        product: productDetail._id,
        quantity,
        unitPrice,
        subTotal,
        deliveryCharge,
        total,
        seller: productDetail.seller || null,
        status: OrderStatus.PENDING,
        createdBy: loggedInUser._id,
        updatedBy: loggedInUser._id
      };

      const existingCart = await orderDetailSvc.getSingleRowByFilter({
        order: null,
        buyer: loggedInUser._id,
        product: productDetail._id,
        status: OrderStatus.PENDING
      });

      if (existingCart) {
        const nextQuantity = Number(existingCart.quantity) + requestedQuantity;
        if (nextQuantity > availableStock) {
          throw {
            code: 422,
            message: `Cannot add ${requestedQuantity}. Only ${availableStock} item(s) available in stock.`,
            status: "INSUFFICIENT_STOCK",
            details: {
              inCart: Number(existingCart.quantity),
              requested: requestedQuantity,
              available: availableStock
            }
          };
        }

        existingCart.quantity = nextQuantity;
        existingCart.unitPrice = unitPrice;
        existingCart.subTotal = existingCart.quantity * unitPrice;
        existingCart.total = existingCart.subTotal + deliveryCharge;
        existingCart.updatedBy = loggedInUser._id;

        await existingCart.save();

        return res.status(200).json({
          success: true,
          message: "Cart updated successfully.",
          data: existingCart
        });
      } else {
        const newCart = await orderDetailSvc.createCart(currentItem);
        if (!newCart) {
          throw {
            code: 500,
            message: "Error creating cart.",
            status: "CART_CREATION_FAILED"
          };
        }

        return res.status(201).json({
          success: true,
          message: "Cart created successfully.",
          data: newCart
        });
      }
    } catch (exception) {
      next(exception);
    }
  }

  //  LIST CART ITEMS
  async ListMyCartItems(req, res, next) {
    try {
      const filter = {
        order: { $eq: null },
        buyer: req.user._id,
        status: OrderStatus.PENDING
      };

      const { data, pagination } = await orderDetailSvc.getAllRowByFilter(filter, req.query);

      res.status(200).json({
        success: true,
        message: "Cart items fetched successfully.",
        data,
        pagination
      });
    } catch (exception) {
      next(exception);
    }
  }

  //  REMOVE FROM CART
  async removeFromCart(req, res, next) {
    try {
      const { quantity, product } = req.body;
      const loggedInUser = req.user;

      const productDetail = await productService.getSingleRowByFilter({
        _id: product,
        status: Status.Active
      });

      if (!productDetail) {
        throw {
          code: 422,
          message: "Product does not exist.",
          status: "PRODUCT_NOT_FOUND"
        };
      }

      const cartDetail = await orderDetailSvc.getSingleRowByFilter({
        order: null,
        buyer: loggedInUser._id,
        product: productDetail._id,
        status: OrderStatus.PENDING
      });

      if (!cartDetail) {
        throw {
          code: 422,
          message: "Cart item not found.",
          status: "CART_ITEM_NOT_FOUND"
        };
      }

      // Remove the entire item if quantity is equal or zero
      if (+cartDetail.quantity === +quantity || +quantity === 0) {
        await cartDetail.deleteOne();

        return res.status(200).json({
          success: true,
          message: "Cart item removed successfully."
        });
      }

      // If trying to remove more than exists
      if (+quantity > +cartDetail.quantity) {
        throw {
          code: 422,
          message: "Quantity exceeds item count in cart.",
          status: "QUANTITY_EXCEEDS"
        };
      }

      // Otherwise, update the quantity
      cartDetail.quantity -= quantity;
      cartDetail.subTotal = cartDetail.quantity * cartDetail.unitPrice;
      cartDetail.total = cartDetail.subTotal + cartDetail.deliveryCharge;
      cartDetail.updatedBy = loggedInUser._id;

      await cartDetail.save();

      return res.status(200).json({
        success: true,
        message: "Cart item updated successfully.",
        data: cartDetail
      });

    } catch (exception) {
      next(exception);
    }
  }
}

module.exports = new OrderDetailController();
