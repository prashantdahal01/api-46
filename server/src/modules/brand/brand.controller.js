const { userRoles } = require("../../config/constant");
const { brandService } = require("./brand.service");

class BrandController {
    async CreateBrand(req, res, next) {
        try {
            const brand = await brandService.createBrand(req);
            res.status(201).json({
                success: true,
                message: "Brand created successfully",
                data: brand,
                options: true
            });
        } catch (exception) {
            next(exception);
        }
    }

    async listAllBrands(req, res, next) {
        try {
            let filter = {};

            if (req.query.status) {
                filter.status = req.query.status;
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

            const brands = await brandService.getAllRowByFilter(filter, paginationFilter);

            res.status(200).json({
                success: true,
                message: "Brands fetched successfully",
                data: brands.data,
                pagination: brands.pagination
            });
        } catch (exception) {
            next(exception);
        }
    }

    async getBrandDetailById(req, res, next) {
        try {
            let filter = { _id: req.params.brandId };

            if (req.loggedInUser.role !== userRoles.ADMIN) {
                filter.createdBy = req.loggedInUser._id;
            }

            const brand = await brandService.getAllRowByFilter(filter);

            if (!brand) {
                return res.status(404).json({
                    success: false,
                    message: "Brand not found"
                });
            }

            res.status(200).json({
                success: true,
                message: "Brand fetched successfully",
                data: brand
            });
        } catch (exception) {
            next(exception);
        }
    }

    async updateBrandById(req, res, next) {
        try {
            const updated = await brandService.updateBrand(req);

            res.status(200).json({
                success: true,
                message: "Brand updated successfully",
                data: updated
            });
        } catch (exception) {
            next(exception);
        }
    }

    async deleteBrandById(req, res, next) {
        try {
            const result = await brandService.deleteBrand(req.params.brandId, req.loggedInUser);

            res.status(200).json({
                success: true,
                message: "Brand deleted successfully",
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

            const brands = await brandService.getAllRowByFilter(filter);

            res.status(200).json({
                success: true,
                message: "Public brand list fetched successfully",
                data: brands.data || brands
            });
        } catch (exception) {
            next(exception);
        }
    }
}

module.exports = new BrandController();
