const FileUploadService = require("../../service/fileupload.service");
const CloudinaryService = require("../../service/cloudinary.service");
const CategoryModel = require("./category.model");
const slugify = require("slugify");

const fileUploadSvc = new FileUploadService(new CloudinaryService());

class CategoryService {
  async transformToCategoryData(req) {
    const payload = { ...req.body };

    if (payload.name) {
      payload.slug = slugify(payload.name, { lower: true, strict: true });
    }

    if (req.file) {
      const uploadResult = await fileUploadSvc.uploadFile(req.file.path, "/category");
      payload.logo = {
        publicId: uploadResult.publicId,
        url: uploadResult.url,
        thumbUrl: uploadResult.thumbUrl
      };
    }

    payload.updatedBy = req.user._id;
    if (!req.params.categoryId) {
      payload.createdBy = req.user._id;
    }

    return payload;
  }

  async createCategory(req) {
    const categoryData = await this.transformToCategoryData(req);
    return await CategoryModel.create(categoryData);
  }

  async getAllRowByFilter(filter = {}, options = {}) {
    const page = parseInt(options.page) || 1;
    const limit = parseInt(options.limit) || 15;
    const sort = options.sort || { createdAt: -1 };
    const skip = (page - 1) * limit;

    const categories = await CategoryModel.find(filter)
      .populate("createdBy", ["name", "email"])
      .populate("updatedBy", ["name", "email"])
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const totalCount = await CategoryModel.countDocuments(filter);

    return {
      data: categories,
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit)
      }
    };
  }

  async getRowByFilter(filter) {
    return await CategoryModel.findOne(filter)
      .populate("createdBy", ["name", "email"])
      .populate("updatedBy", ["name", "email"]);
  }

  async updateCategory(req) {
    const categoryId = req.params.categoryId;
    const categoryData = await this.transformToCategoryData(req);
    return await CategoryModel.findByIdAndUpdate(categoryId, { $set: categoryData }, { new: true });
  }

  async deleteCategory(categoryId, user) {
    return await CategoryModel.findByIdAndDelete(categoryId);
  }
}

const categoryService = new CategoryService();
module.exports = { categoryService };
