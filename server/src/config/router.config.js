// src/config/router.config.js

const router = require("express").Router();
const Checklogin = require("../middlewares/auth.middleware");

const authRouter = require("../modules/auth/auth.router");
const homeRouter = require("../modules/auth/home/home.router"); 
const brandRouter = require("../modules/brand/brand.router");
const categoryRouter = require("../modules/category/category.router");
const productRouter = require("../modules/product/product.router");
const orderDetailRouter = require("../modules/order-details/order-detail.router");
const orderRouter = require("../modules/order/order.router");
const userRouter = require("../modules/user/user.router");

// Root route
router.get('/', (req, res) => {
    res.json({ message: "Root working", status: "OK" });
});

// Protected route example
router.get('/me', Checklogin(), (req, res) => {
    res.json({
        message: "You are authenticated",
        user: req.user || "User not attached",
        status: "OK"
    });
});

// Mount routers
router.use('/auth', authRouter);
router.use('/', homeRouter);
router.use('/brand', brandRouter);
router.use('/category', categoryRouter);
router.use('/product', productRouter);
router.use('/cart',orderDetailRouter);
router.use('/order', orderRouter);
router.use('/user', userRouter);
module.exports = router;
