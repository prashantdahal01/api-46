const OrderDetailModel = require("./order-detail.model");
const OrderModel = require('../order/order.model'); 
const { OrderStatus } = require('../../config/constant');

class OrderDetailService {
  // Get a single cart item
  async getSingleRowByFilter(filter) {
    try {
      const orderDetail = await OrderDetailModel.findOne(filter)
        .populate("order", ["_id", "orderCode", "subTotal", "vat", "discount", "total", "status", "isPaid"])
        .populate("buyer", ["_id", "name", "email", "role", "phone", "image"])
        .populate("seller", ["_id", "name", "email", "role", "phone", "image"])
        .populate("createdBy", ["_id", "name", "email", "role", "phone", "image"])
        .populate("updatedBy", ["_id", "name", "email", "role", "phone", "image"])
        .populate("product", ["_id", "name", "slug", "afterDiscount", "seller", "stock"]);

      return orderDetail;
    } catch (error) {
      throw new Error("Error getting cart item: " + error.message);
    }
  }

  // Get multiple cart items with pagination
  async getAllRowByFilter(filter = {}, query = {}) {
    try {
      const page = parseInt(query.page) || 1;
      const limit = parseInt(query.limit) || 15;
      const skip = (page - 1) * limit;

      const data = await OrderDetailModel.find(filter)
        .populate("order", ["_id", "orderCode", "subTotal", "vat", "discount", "total", "status", "isPaid"])
        .populate("buyer", ["_id", "name", "email", "role", "phone", "image"])
        .populate("seller", ["_id", "name", "email", "role", "phone", "image"])
        .populate("createdBy", ["_id", "name", "email", "role", "phone", "image"])
        .populate("updatedBy", ["_id", "name", "email", "role", "phone", "image"])
        .populate("product", ["_id", "name", "slug", "afterDiscount", "seller", "stock"])
        .sort({ createdAt: "desc" })
        .skip(skip)
        .limit(limit);

      const count = await OrderDetailModel.countDocuments(filter);

      return {
        data,
        pagination: {
          page,
          limit,
          total: count,
          totalPages: Math.ceil(count / limit),
        },
      };
    } catch (exception) {
      throw new Error("Error fetching cart items: " + exception.message);
    }
  }

  // Create a new cart item
  async createCart(data) {
    try {
      const orderDetail = new OrderDetailModel(data);
      return await orderDetail.save();
    } catch (exception) {
      throw new Error("Error creating cart: " + exception.message);
    }
  }

  // Update a single cart item
  async updateSingleCartByFilter(filter, data) {
    try {
      const update = await OrderDetailModel.findOneAndUpdate(
        filter,
        { $set: data },
        { new: true }
      );
      return update;
    } catch (exception) {
      throw new Error("Error updating cart: " + exception.message);
    }
  }

  // Associate order to cart items after placing order
  async associateOrderToDetail(cartItems, orderObj) {
    try {
      const updatePromises = cartItems.map(od => {
        od.order = orderObj._id;
        od.status = OrderStatus.CONFIRMED; // Use constant enum status
        return od.save();
      });
      await Promise.all(updatePromises);
    } catch (error) {
      throw new Error("Error associating order to cart items: " + error.message);
    }
  }
}

module.exports = new OrderDetailService();
