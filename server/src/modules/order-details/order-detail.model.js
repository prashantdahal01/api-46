const mongoose = require('mongoose');
const { OrderStatus } = require('../../config/constant');

const orderDetailSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: false  // ✅ Cart items may not belong to an order yet
  },
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  unitPrice: {
    type: Number,
    required: true,
  },
  subTotal: {
    type: Number,
    required: true,
  },
  deliveryCharge: {
    type: Number,
    required: true,
  },
  total: {
    type: Number,
    required: true,
  },
  seller: {
    type: mongoose.Types.ObjectId,
    ref: 'User',
    required: false, // ✅ Some products may not have a seller
  },
  status: {
    type: String,
    enum: Object.values(OrderStatus),
    default: OrderStatus.PENDING
  },
  createdBy: {
    type: mongoose.Types.ObjectId,
    ref: 'User',
    required: true
  },
  updatedBy: {
    type: mongoose.Types.ObjectId,
    ref: 'User',
    required: false // ✅ Optional for initial cart creation
  }
}, {
  timestamps: true,
  versionKey: false
});

// Auto-update `updatedAt`
orderDetailSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

const OrderDetail = mongoose.models.OrderDetail || mongoose.model('OrderDetail', orderDetailSchema);
module.exports = OrderDetail;
