// src/config/router.config.js

const router = require("express").Router();
const Checklogin = require("../middlewares/auth.middleware");

const authRouter = require("../modules/auth/auth.router");
const homeRouter = require("../modules/auth/home/home.router"); 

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

module.exports = router;
