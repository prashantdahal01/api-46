const express = require("express")
const router = require("./router.config")
const app = express()

app.use("/api/v1/", router)// mounting/loading

module.exports = app;
