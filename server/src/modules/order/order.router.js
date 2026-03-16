const orderRouter = require('express').Router();
const Joi = require('joi');
const checkLogin = require('../../middlewares/auth.middleware');
const bodyValidation = require('../../middlewares/validator.middleware');
const { userRoles } = require('../../config/constant');
const orderController = require('./order.controller');

const CheckoutDTO = Joi.object({
  cartIds: Joi.array().items(Joi.string().required()).min(1).required(),
  paymentMethod: Joi.string().valid('cod', 'esewa', 'khalti').default('cod'),
});

orderRouter.post(
  '/place-order',
  // After (allow ADMIN temporarily for testing)
  checkLogin([userRoles.ADMIN, userRoles.CUSTOMER]),
  bodyValidation(CheckoutDTO),
  orderController.checkout
);

orderRouter.get(
  '/',
  checkLogin([userRoles.ADMIN, userRoles.SELLER, userRoles.CUSTOMER]),
  orderController.getOrders
);

orderRouter.get('/esewa/success', orderController.handleEsewaSuccess);
orderRouter.get('/esewa/failure', orderController.handleEsewaFailure);

module.exports = orderRouter;
