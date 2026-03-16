const { userRoles } = require("../../config/constant");
const { categoryService } = require("./category.service");

class CategoryController {
  async CreateCategory(req, res, next) {
    try {
      const category = await categoryService.createCategory(req);
      res.status(201).json({
        success: true,
        message: "Category created successfully",
        data: category
      });
    } catch (exception) {
      next(exception);
    }
  }

  async listAllCategories(req, res, next) {
    try {
      let filter = {};

      if (req.query.status) {
        filter.status = req.query.status.toLowerCase();
      }

      if (req.query.search) {
        filter.$or = [
          { name: new RegExp(req.query.search, "i") },
          { slug: new RegExp(req.query.search, "i") }
        ];
      }

      if (req.query.isFeature === "true") {
        filter.isFeature = true;
      } else if (req.query.isFeature === "false") {
        filter.isFeature = false;
      }

      const paginationFilter = {
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 15,
        sort: req.query.sortBy
          ? { [req.query.sortBy]: req.query.order === "asc" ? 1 : -1 }
          : { createdAt: -1 }
      };

      const categories = await categoryService.getAllRowByFilter(filter, paginationFilter);

      res.status(200).json({
        success: true,
        message: "Categories fetched successfully",
        data: categories.data,
        pagination: categories.pagination
      });
    } catch (exception) {
      next(exception);
    }
  }

  async getCategoryDetailById(req, res, next) {
    try {
      let filter = { _id: req.params.categoryId };

      if (req.user.role !== userRoles.ADMIN) {
        filter.createdBy = req.user._id;
      }

      const category = await categoryService.getRowByFilter(filter);

      if (!category) {
        return res.status(404).json({
          success: false,
          message: "Category not found"
        });
      }

      res.status(200).json({
        success: true,
        message: "Category fetched successfully",
        data: category
      });
    } catch (exception) {
      next(exception);
    }
  }

  async updateCategoryById(req, res, next) {
    try {
      const updated = await categoryService.updateCategory(req);

      res.status(200).json({
        success: true,
        message: "Category updated successfully",
        data: updated
      });
    } catch (exception) {
      next(exception);
    }
  }

  async deleteCategoryById(req, res, next) {
    try {
      const result = await categoryService.deleteCategory(req.params.categoryId, req.user);

      res.status(200).json({
        success: true,
        message: "Category deleted successfully",
        data: result
      });
    } catch (exception) {
      next(exception);
    }
  }

  async listAllPublic(req, res, next) {
    try {
      const filter = {
        status: 'active'
      };

      if (req.query.isFeature === "true") {
        filter.isFeature = true;
      }

      const categories = await categoryService.getAllRowByFilter(filter);

      res.status(200).json({
        success: true,
        message: "Public category list fetched successfully",
        data: categories.data || categories
      });
    } catch (exception) {
      next(exception);
    }
  }
}

module.exports = new CategoryController();
