// src/config/express.config.js

const express = require("express");
const router = require("./router.config");
const app = express();

// Parse JSON bodies
app.use(express.json());

//static middleware
app.use('/assets', express.static('./public/uploads'))

// Middleware to set dummy user (optional for testing)
app.use((req, res, next) => {
    req.user = { name: "Prashant Dahal" }; // Optional, for testing `req.user`
    next();
});

// Main routes
app.use("/api/v1", router);

// 404 Not Found handler
app.use((req, res, next) => {
    next({
        code: 404,
        message: "Resource Not Found",
        status: "NOT_FOUND"
    });
});

// Global Error Handler
app.use((error, req, res, next) => {
    const statusCode = error.code || 500;
    const details = error.details || null;
    const message = error.message || "An unexpected error occurred";
    const status = error.status || "INTERNAL_SERVER_ERROR";

    res.status(statusCode).json({
        error: details,
        message: message,
        status: status,
        options: null
    });
});

module.exports = app;
