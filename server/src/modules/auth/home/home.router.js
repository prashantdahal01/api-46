// src/modules/home/home.router.js

const router = require("express").Router();
const homeCtrl = require("./home.controller");


router.get("/home", homeCtrl.homePage);

module.exports = router;
