const express = require("express");
require("./mongo.config");
const router = require("./router.config");
const multer = require("multer");
const cors = require("cors"); // ✅ ADD THIS


const app = express();

// ✅ Enable CORS for your frontend URLs
app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true, // if you use cookies / auth headers
  })
);

// ✅ Parse JSON bodies
app.use(express.json({ limit: "10mb" }));

// ✅ Serve static files
app.use("/assets", express.static("./public/uploads"));

// Dummy middleware (optional)
app.use((req, res, next) => {
  req.user = { name: "Prashant Dahal" };
  next();
});

// ✅ Mount main routes
app.use("/api/v1", router);

// 404 handler
app.use((req, res, next) => {
  next({
    code: 404,
    message: "Resource Not Found",
    status: "NOT_FOUND",
  });
});

// ✅ Global error handler
app.use((error, req, res, next) => {
  console.error("FULL ERROR:", error);

  if (
    error instanceof multer.MulterError ||
    (typeof error.code === "string" && error.code.startsWith("LIMIT_"))
  ) {
    return res.status(400).json({
      error: error.message,
      message: "File upload error",
      status: "BAD_REQUEST",
      options: null,
    });
  }

  if (error.name === "MongoServerError") {
    return res.status(500).json({
      error: error,
      message: "Database error occurred",
      status: "DATABASE_ERROR",
      options: null,
    });
  }

  if (typeof error.message === "string" && error.message.includes("Unsupported file type")) {
    return res.status(400).json({
      error: error.message,
      message: "Invalid file format",
      status: "BAD_REQUEST",
      options: null,
    });
  }

  const statusCode = typeof error.code === "number" ? error.code : 500;
  const details = error.details || null;
  const message = error.message || "An unexpected error occurred";
  const status = error.status || "INTERNAL_SERVER_ERROR";

  res.status(statusCode).json({
    error: details,
    message: message,
    status: status,
    options: null,
  });
});

module.exports = app;
