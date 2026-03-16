const mongoose = require('mongoose');
const { OrderStatus } = require('../../config/constant');

const orderSchema = new mongoose.Schema({
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderCode: { type: String, required: true, unique: true },
  subTotal: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  vat: { type: Number, default: 0 },
  total: { type: Number, required: true },
  paymentMethod: {
    type: String,
    enum: ['cod', 'esewa', 'khalti'],
    default: 'cod',
  },
  paymentReference: { type: String },
  status: {
    type: String,
    enum: Object.values(OrderStatus),
    default: OrderStatus.PENDING,
  },
  isPaid: { type: Boolean, default: false },
  paymentMethod: {
    type: String,
    enum: ['cod', 'esewa', 'khalti'],
    default: 'cod',
  },
  paymentReference: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, {
  timestamps: true,
  versionKey: false
});

const OrderModel = mongoose.models.Order || mongoose.model('Order', orderSchema);
module.exports = OrderModel;
