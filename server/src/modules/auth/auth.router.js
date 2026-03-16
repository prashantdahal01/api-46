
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
const bodyValidator = require("../../middlewares/validator.middleware");
const { RegisterUserDTO, LoginDTO } = require("./auth.validator");
const checkLogin = require("../../middlewares/auth.middleware"); // ✅ Add this line

const authRouter = express.Router();

authRouter.post(
  "/register",
  uploader().single("image"),
  bodyValidator(RegisterUserDTO),
  AuthController.registerUser
);

authRouter.get("/activate", AuthController.activateUserProfile);

authRouter.post("/login", bodyValidator(LoginDTO), AuthController.login);


authRouter.get("/me", checkLogin(), AuthController.getLoggedInUserProfile); 

authRouter.get("/profile", AuthController.getLoggedInUserProfile);

module.exports = authRouter;



//last execution is controller
