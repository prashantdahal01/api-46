const express = require("express");
const categoryRouter = express.Router();
const { userRoles } = require("../../config/constant");
const checkLogin = require("../../middlewares/auth.middleware");
const uploader = require("../../middlewares/uploader.middleware");
const Joi = require("joi");
const categoryCtrl = require("./category.controller");
const bodyValidator = require("../../middlewares/validator.middleware");

const CategoryDTO = Joi.object({
  name: Joi.string().min(3).max(50).required(),
  isFeature: Joi.boolean().default(false),
  inMenu: Joi.boolean().default(false),
  parentId: Joi.string().allow(null, '').optional().default(null),
  brands: Joi.array().items(Joi.string()).optional().default([]),
  status: Joi.string().valid('active', 'inactive').default('inactive'),
  icon: Joi.string().allow(null, '').optional().default(null),
});

// Create
categoryRouter.post(
  '/',
  checkLogin([userRoles.ADMIN, userRoles.SELLER]),
  uploader('image').single('icon'),
  bodyValidator(CategoryDTO),
  categoryCtrl.CreateCategory
);

// Read
categoryRouter.get('/all-list', categoryCtrl.listAllPublic);
categoryRouter.get('/', checkLogin([userRoles.ADMIN, userRoles.SELLER]), categoryCtrl.listAllCategories);
categoryRouter.get('/:categoryId', checkLogin([userRoles.ADMIN, userRoles.SELLER]), categoryCtrl.getCategoryDetailById);

// Update
categoryRouter.put(
  '/:categoryId',
  checkLogin([userRoles.ADMIN, userRoles.SELLER]),
  uploader('image').single('icon'),
  bodyValidator(CategoryDTO),
  categoryCtrl.updateCategoryById
);

// Delete
categoryRouter.delete('/:categoryId', checkLogin([userRoles.ADMIN, userRoles.SELLER]), categoryCtrl.deleteCategoryById);

module.exports = categoryRouter;
