// src/service/user.service.js

const bcrypt = require("bcryptjs");
const FileUploadService = require("../../service/fileupload.service");
const CloudinaryService = require("../../service/cloudinary.service");
const { rendomStringGenerate } = require("../../utilities/helpers");
const { Status } = require("../../config/constant");
const { userRoles } = require("../../config/constant"); // 
const UserModel = require("./user.model");

const fileUploadSvc = new FileUploadService(new CloudinaryService());

class UserService {
  async trasformUserRegister(req) {
    try {
      const data = req.body;

      if (req.file) {
        const file = await fileUploadSvc.uploadFile(req.file.path, "/users");
        data.image = file?.url || null;
      }

      data.password = bcrypt.hashSync(data.password, 12);
      data.activationToken = rendomStringGenerate(20);
      data.expireTime = new Date(Date.now() + 3600000); // changed from expireAt to expireTime
      // data.status = Status.Inactive; // Usually new users are inactive until activation

      return data;
    } catch (exception) {
      throw exception;
    }
  }

 


  async getSingleRowByFilter(filter) {
    try{
      const userDetail = await UserModel.findOne(filter)
      return userDetail;

    }catch(exception) {
      throw exception;
    }
  }

  getUserPublicProfile(user) {
    return {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      image: user.image,
      address: user.address,
      dob: user.dob,
      phone: user.phone
    };
  }

  async userRegister(data) {
    const User = require("./user.model"); // Load model
    return await User.create(data); // 
  }
}

module.exports = new UserService();
