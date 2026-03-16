const { Status } = require("../../config/constant");
const AuthMailSvc = require("./auth.mail");
const UserService = require("../user/user.service");
const { rendomStringGenerate } = require("../../utilities/helpers");
const { RegisterUserDTO } = require("./auth.validator");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs"); // Missing bcrypt import
const { AppConfig } = require("../../config/config");
const authService = require("./auth.service");

class AuthController {
  registerUser = async (req, res, next) => {
    try {
      console.log("1. Raw request body:", JSON.stringify(req.body, null, 2));

      const { error, value } = RegisterUserDTO.validate(req.body, { abortEarly: false });
      if (error) {
        console.log("2. Validation errors:", error.details);
        const errors = error.details.map(err => ({
          field: err.path.join('.'),
          message: err.message.replace(/"/g, '')
        }));
        return res.status(400).json({ status: 'VALIDATION_ERROR', errors });
      }

      console.log("3. Validated data:", value);

      const transformedData = await UserService.trasformUserRegister(req);
      console.log("4. Transformed data:", transformedData);

      const user = await UserService.userRegister(transformedData);
      console.log("5. User created:", user);

      await AuthMailSvc.notifyUserRegistration(user);
      console.log("6. Activation email sent");

      return res.status(201).json({
        data: user,
        message: "Registration successful",
        status: "OK"
      });

    } catch (error) {
      console.error("7. FULL ERROR DETAILS:", {
        name: error.name,
        message: error.message,
        stack: error.stack,
        code: error.code,
        keyPattern: error.keyPattern,
        errors: error.errors
      });

      if (error.name === 'ValidationError') {
        const errors = {};
        Object.keys(error.errors).forEach(key => {
          errors[key] = error.errors[key].message;
        });
        return res.status(400).json({ status: 'VALIDATION_ERROR', errors });
      }

      if (error.code === 11000) {
        const duplicateField = Object.keys(error.keyPattern)[0];
        return res.status(409).json({
          status: 'DUPLICATE_KEY',
          message: `${duplicateField} already exists`
        });
      }

      return res.status(500).json({
        status: "INTERNAL_SERVER_ERROR",
        message: process.env.NODE_ENV === 'development'
          ? error.message
          : 'Registration failed. Please try again later.',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  };

  getLoggedInUserProfile = (req, res, next) => {
    res.json({
      data: req.user || {},
      message: "Your profile",
      status: "OK",
      options: null
    });
  };

  login = async (req, res, next) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          message: "Email and password are required",
          status: "BAD_REQUEST"
        });
      }

      const userInfo = await UserService.getSingleRowByFilter({ email });
      if (!userInfo) {
        return res.status(404).json({
          message: "User not registered yet",
          status: "USER_NOT_REGISTERED"
        });
      }

      if (!bcrypt.compareSync(password, userInfo.password)) { //|| userInfo.activationToken !== null
        return res.status(422).json({
          message: "Invalid password",
          status: "CREDENTIALS_NOT_MATCHED"
        });
      }

      if (userInfo.status !== Status.Active ) {
        return res.status(403).json({
          message: "Account not activated or pending activation",
          status: "FORBIDDEN"
        });
      }
      

      const accessToken = jwt.sign({
        sub: userInfo._id,
        typ: "Bearer",
        email: userInfo.email,
      }, process.env.JWT_SECRET, { expiresIn: '1h' });

      const refreshToken = jwt.sign({
        sub: userInfo._id,
        typ: "Refresh",
      }, AppConfig.jwttokenSecret, { expiresIn: '7d' });

      let sessionData = {
        user: userInfo._id,
        token:{
          access: accessToken,
          refresh: refreshToken
        },
        accessDevices: "web",
        
        
        expiresAt: new Date(Date.now() + 3600000), // 1 hour
        createdAt: new Date(),
        ip:  req.headers['x-forwarded-for'] || req.connection.remoteAddress
      }
      await authService.storeSession(sessionData);
      console.log("Session stored successfully");
      res.json({
        data: {
          user: userInfo,
          accessToken,
          refreshToken
        },
        message: "Login successful",
        status: "LOGIN_SUCCESS",
        options: null
      });

    } catch (error) {
      console.error("Error during login:", error);
      next(error);
    }
  };

  activateUserProfile = async (req, res, next) => {
  try {
    const token = req.query.token;
    console.log("Token received:", token);

    if (!token) {
      return res.status(400).json({
        message: "Activation token is required",
        status: "BAD_REQUEST"
      });
    }

    const userDetail = await UserService.getSingleRowByFilter({ activationToken: token });
    console.log("User found:", userDetail);

    if (!userDetail) {
      return res.status(404).json({
        message: "Invalid or expired activation token",
        status: "NOT_FOUND"
      });
    }

    if (userDetail.expireTime && Date.now() > new Date(userDetail.expireTime).getTime()) {
      userDetail.activationToken = rendomStringGenerate(150);
      userDetail.expireTime = new Date(Date.now() + 3600000);
      await userDetail.save();
      await AuthMailSvc.notifyUserRegistration(userDetail);
      return res.json({
        data: null,
        message: "Activation link expired. A new one has been sent to your email.",
        status: "OK"
      });
    }

    userDetail.status = "active";
    userDetail.activationToken = null;
    userDetail.expireTime = null;
    await userDetail.save();

    return res.json({
      data: null,
      message: "Account activated successfully",
      status: "OK"
    });

  } catch (error) {
    console.error("Error during activation:", error);
    return res.status(500).json({
      message: "Server error during activation",
      status: "INTERNAL_SERVER_ERROR"
    });
  }
};
}

module.exports = new AuthController();


