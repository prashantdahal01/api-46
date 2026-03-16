const { userRoles } = require("../../config/constant");
const { productService } = require("./product.service");

class ProductController {
  async CreateProduct(req, res, next) {
    try {
      const product = await productService.createProduct(req);
      res.status(201).json({
        success: true,
        message: "Product created successfully",
        data: product,
        options: true,
      });
    } catch (exception) {
      next(exception);
    }
  }

  async listAllProducts(req, res, next) {
    try {
      let filter = {};

      if (req.query.status) {
        filter.status = req.query.status;
      }

      if (req.query.search) {
        filter.$or = [
          { name: new RegExp(req.query.search, "i") },
          { slug: new RegExp(req.query.search, "i") },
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
          : { createdAt: -1 },
      };

      const products = await productService.getAllRowByFilter(
        filter,
        paginationFilter
      );

      res.status(200).json({
        success: true,
        message: "Products fetched successfully",
        data: products.data,
        pagination: products.pagination,
      });
    } catch (exception) {
      next(exception);
    }
  }

  async getProductDetailById(req, res, next) {
    try {
      let filter = { _id: req.params.productId };

      if (req.user.role !== userRoles.ADMIN) {
        filter.createdBy = req.user._id;
      }

      const product = await productService.getSingleRowByFilter(filter);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Product fetched successfully",
        data: product,
      });
    } catch (exception) {
      next(exception);
    }
  }

  async updateProductById(req, res, next) {
    try {
      const updated = await productService.updateProduct(req);

      res.status(200).json({
        success: true,
        message: "Product updated successfully",
        data: updated,
      });
    } catch (exception) {
      next(exception);
    }
  }

  async deleteProductById(req, res, next) {
    try {
      const result = await productService.deleteProduct(
        req.params.productId,
        req.user
      );

      res.status(200).json({
        success: true,
        message: "Product deleted successfully",
        data: result,
      });
    } catch (exception) {
      next(exception);
    }
  }

  async listAllPublic(req, res, next) {
    try {
      const filter = {
        status: "active",
      };

      if (req.query.isFeature === "true") {
        filter.isFeature = true;
      }

      const products = await productService.getAllRowByFilter(filter);

      res.status(200).json({
        success: true,
        message: "Public product list fetched successfully",
        data: products.data || products,
      });
    } catch (exception) {
      next(exception);
    }
  }
}

module.exports = new ProductController();
