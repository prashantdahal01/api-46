const express = require("express");
const productRouter = express.Router();
const { userRoles } = require("../../config/constant");
const checkLogin = require("../../middlewares/auth.middleware");
const uploader = require("../../middlewares/uploader.middleware");
const Joi = require("joi");
const productCtrl = require("./product.controller");
const bodyValidator = require("../../middlewares/validator.middleware");

// Validation schema (as you wrote, good fix)
const normalizeCategoryField = Joi.alternatives()
  .try(
    Joi.array().items(Joi.string()).min(1),
    Joi.string()
  )
  .custom((value, helpers) => {
    if (Array.isArray(value)) {
      return value;
    }

    if (typeof value === "string" && value.trim().length) {
      return [value];
    }

    return helpers.error("array.min");
  }, "Normalize category input");

const ProductDTO = Joi.object({
  name: Joi.string().min(3).max(250).required(),
  price: Joi.number().min(10000).required(),
  discount: Joi.number().min(0).max(85).optional().default(0),
    
  description: Joi.string().required(),
  category: normalizeCategoryField.required(),
  brand: Joi.string().allow(null, '').optional().default(null),
  isFeature: Joi.boolean().default(false),
  seller: Joi.string().allow(null, '').optional().default(null),
  stock: Joi.number().min(0).default(0),
  sku: Joi.string().required(),
  status: Joi.string().valid('active', 'inactive').default('inactive'),
  images: Joi.array().items(Joi.string()).optional(),
});

// Create product
productRouter.post(
  '/',
  checkLogin([userRoles.ADMIN, userRoles.SELLER]),
  uploader('image').array('image'),
  bodyValidator(ProductDTO),
  productCtrl.CreateProduct
);

// Public product list
productRouter.get('/', productCtrl.listAllPublic);

// List all products — specific route
productRouter.get(
  '/all-product',
  checkLogin([userRoles.ADMIN, userRoles.SELLER]),
  productCtrl.listAllProducts
);

// Get product by ID (must be after '/all-product')
productRouter.get(
  '/:productId',
  checkLogin([userRoles.ADMIN, userRoles.SELLER]),
  productCtrl.getProductDetailById
);

// Update product
productRouter.put(
  "/:productId",
  checkLogin([userRoles.ADMIN, userRoles.SELLER]),
  uploader().single('icon'),
  bodyValidator(ProductDTO),
  productCtrl.updateProductById
);

// Delete product
productRouter.delete(
  '/:productId',
  checkLogin([userRoles.ADMIN, userRoles.SELLER]),
  productCtrl.deleteProductById
);

module.exports = productRouter;
