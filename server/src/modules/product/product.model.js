const mongoose = require('mongoose');
const { Status } = require('../../config/constant');
const { type } = require('os');
const { required} = require('joi');

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      min: 3,
      max: 250,
      required: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
    },
    price: {
      type: Number,
      min: 10000,
      required: true,
    },
    discount:{
      type: Number,
      min: 0,
      max: 85,
      default: 0,
    },
    afterDiscount: {
      type: Number,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: [{
      type: mongoose.Types.ObjectId,
      ref: 'Category',
      required: true,
    }],
    brand: {
      type: mongoose.Types.ObjectId,
      ref: 'Brand',
      default: null,
    },
    
    isFeature: {
      type: Boolean,
      default: false,
    },
    seller: {
      type: mongoose.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    stock: {
      type: Number,
      min: 0,
      default: 0,
    },

    sku: {
      type: String,
      required: true,
      unique: true,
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
    images: [{
      publicId: String,
      url: String,
      thumbUrl: String,  
    }],
  },
  {
    timestamps: true, 
    autoCreate: true,
    autoIndex: true,
  }
);

const ProductModel = mongoose.models.Product || mongoose.model('Product', ProductSchema);

module.exports = ProductModel;
