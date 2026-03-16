const orderDetailRouter = require("express").Router();
const Joi = require("joi");
const { userRoles } = require("../../config/constant");
const checkLogin = require("../../middlewares/auth.middleware");
const bodyValidation = require("../../middlewares/validator.middleware");
const orderDetailController = require("./order-detail.controller");

const AddToCartDTO = Joi.object({
  product: Joi.string().required(),
  quantity: Joi.number().min(1).required(),
});

orderDetailRouter.post(
  "/",
  checkLogin([userRoles.ADMIN, userRoles.CUSTOMER]),
  bodyValidation(AddToCartDTO),
  orderDetailController.addToCart
);

orderDetailRouter.get(
  "/",
  checkLogin([userRoles.ADMIN, userRoles.CUSTOMER]),
  orderDetailController.ListMyCartItems
);

orderDetailRouter.post(
  "/remove",
  checkLogin([userRoles.ADMIN, userRoles.CUSTOMER]),
  bodyValidation(AddToCartDTO),
  orderDetailController.removeFromCart // ✅ FIXED
);

module.exports = orderDetailRouter;
