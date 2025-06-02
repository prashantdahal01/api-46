const AuthMailSvc = require("./auth.mail");
const FileUploadService = require('../../service/fileupload.service'); // ✅ correct path
const CloudinaryService = require('../../service/cloudinary.service'); // ✅ correct path

const fileUploadSvc = new FileUploadService(new CloudinaryService()); // ✅ instantiate properly

class AuthController {
  registerUser = async (req, res, next) => {
    try {
      const data = req.body;

      const file = await fileUploadSvc.uploadFile(req.file.path, '/users');

      await AuthMailSvc.notifyUserRegistration(data);

      res.json({
        data: { file, data },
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
