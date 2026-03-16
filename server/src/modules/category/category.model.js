const mongoose = require("mongoose");
const { Status } = require("../../config/constant");

const CategorySchema = new mongoose.Schema({
  name: {
    type: String,
    min: 3,
    max: 50,
    required: true,
    unique: true
  },
  slug: {
    type: String,
    required: true,
    unique: true
  },
  logo: {
    publicId: String,
    url: String,
    thumbUrl: String
  },
  isFeature: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: [Status.Active, Status.Inactive],
    default: Status.Inactive
  },
  createdBy: {
    type: mongoose.Types.ObjectId,
    ref: "User",
    required: true
  },
  updatedBy: {
    type: mongoose.Types.ObjectId,
    ref: "User",
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.models.Category || mongoose.model("Category", CategorySchema);
