const userRouter = require("express").Router();
const { userRoles } = require("../../config/constant");
const checkLogin = require("../../middlewares/auth.middleware");
const uploader = require("../../middlewares/uploader.middleware");
const bodyValidator = require("../../middlewares/validator.middleware");
const authCtrl = require("../auth/auth.controller");
const { RegisterUserDTO } = require("../auth/auth.validator");
const userCtrl = require("./user.controller");

// ✅ Admin register a new user (optional)
userRouter.post(
  '/',
  checkLogin([userRoles.ADMIN]),
  uploader().single('image'),
  bodyValidator(RegisterUserDTO),
  authCtrl.registerUser
);

//  Get all users (Admin only)
userRouter.get(
  "/",
  checkLogin([userRoles.ADMIN]),
  userCtrl.listAllUsers
);

//  Update user role or status (Admin only)
userRouter.put(
  "/:id",
  checkLogin([userRoles.ADMIN]),
  userCtrl.updateUser
);

//  Delete user (Admin only)
userRouter.delete(
  "/:id",
  checkLogin([userRoles.ADMIN]),
  userCtrl.deleteUser
);

module.exports = userRouter;
