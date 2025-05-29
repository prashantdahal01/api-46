
//    - Authorization and Authentication
//    - Registration
//    - Activation
//    - Login
//    - System access
//    - Update profile
//    - Update Password
//    - Logout
//    - Forget password
//    - Reset password

const express = require("express");
const uploader = require("../../middlewares/uploader.middleware");
const AuthController = require("./auth.controller");

const authRouter = express.Router();

authRouter.post(
  "/register",
  uploader().single("image"), //Single_image_upload
  AuthController.registerUser
);

authRouter.get("/profile", AuthController.getLoggedInUserProfile);

module.exports = authRouter;


//last execution is controller
