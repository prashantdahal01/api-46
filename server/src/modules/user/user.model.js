const { userRoles, Status, Gender } = require('../../config/constant');
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    minLength: 2,
    maxLength: 50,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true,
    minLength: 6,
    maxLength: 1024
  },
  role: {
    type: String,
    enum: Object.values(userRoles),
    default: userRoles.CUSTOMER
  },
  gender: {
    type: String,
    enum: Object.values(Gender),
    default: null
  },
  address: {
    type: String,
    minLength: 5,
    maxLength: 100,
    default: null
  },
  dob: {
    type: Date,
    default: null
  },
  phone: {
    type: String,
    minLength: 10,
    maxLength: 15,
    default: null
  },
  status: {
    type: String,
    enum: Object.values(Status),
    default: Status.Inactive
  },
  activationToken: {
    type: String,
    default: null
  },
  expireTime: {
    type: Date,
    default: null
  },
  image: {
    publicId: String,
    url: String,
    thumbUrl: String  
  }
}, {
  timestamps: true,
  autoIndex: true,
  autoCreate: true
});

// ✅ Prevent OverwriteModelError in dev (especially with nodemon)
module.exports = mongoose.models.User || mongoose.model('User', UserSchema, 'authUsers');
