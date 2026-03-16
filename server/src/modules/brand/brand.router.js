const express = require("express");
const brandRouter = express.Router();
const { userRoles } = require("../../config/constant");
const checkLogin = require("../../middlewares/auth.middleware");
const uploader = require("../../middlewares/uploader.middleware");
const Joi = require("joi");
const brandCtrl = require("./brand.controller");
const bodyValidator = require("../../middlewares/validator.middleware");

const BrandDTO = Joi.object({
    name: Joi.string().min(3).max(50).required(),
    slug: Joi.string().optional(),
    isFeature: Joi.boolean().default(false),
    status: Joi.string().valid('active', 'inactive').default('inactive'),
    logo: Joi.string().allow(null, '').optional().default(null),
});


brandRouter.post(
    '/',
    checkLogin([userRoles.ADMIN, userRoles.SELLER]),
    uploader('image').single('logo'),
    bodyValidator(BrandDTO),
    brandCtrl.CreateBrand
);
//public apis
brandRouter.get('/all-list', brandCtrl.listAllPublic);

//private apis
brandRouter.get('/', checkLogin([userRoles.ADMIN, userRoles.SELLER]), brandCtrl.listAllBrands);
brandRouter.get('/:brandId', checkLogin([userRoles.ADMIN, userRoles.SELLER]), brandCtrl.getBrandDetailById);
brandRouter.put("/:brandId", checkLogin ([userRoles.ADMIN, userRoles.SELLER]), uploader().single('logo'), bodyValidator(BrandDTO), brandCtrl.updateBrandById);
brandRouter.delete('/:brandId', checkLogin([userRoles.ADMIN, userRoles.SELLER]), brandCtrl.deleteBrandById);
module.exports = brandRouter;
