const mongoose = require('mongoose');
const { Status } = require('../../config/constant');

const BrandSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      min: 3,
      max: 50,
      required: true,
      unique: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
    },
    logo: {
      publicId: String,
      url: String,
      thumbUrl: String,  // corrected typo
    },
    isFeature: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: [Status.Active, Status.Inactive],  // <-- use lowercase values here
      default: Status.Inactive,
    },
    createdBy: {
      type: mongoose.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedBy: {
      type: mongoose.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    autoCreate: true,
    autoIndex: true,
  }
);

const BrandModel = mongoose.model('Brand', BrandSchema);
module.exports = BrandModel;
