class AuthController {
  registerUser = (req, res, next) => {
    try {
      const data = req.body;
      const file = req.file; // ✅ single file

      res.json({
        data: {
          ...data,
          uploadedImage: file?.filename || null
        },
        message: "Register success",
        status: "OK",
        options: null
      });
    } catch (exception) {
      next(exception);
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
}

module.exports = new AuthController();
