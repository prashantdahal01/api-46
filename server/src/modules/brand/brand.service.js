const FileUploadService = require("../../service/fileupload.service");
const CloudinaryService = require("../../service/cloudinary.service");
const BrandModel = require("./brand.model");
const slugify = require("slugify");

const fileUploadSvc = new FileUploadService(new CloudinaryService());

class BrandService {
    async transformToBrandData(req) {
        try {
            const payload = { ...req.body };

            // Generate slug from name
            if (payload.name) {
                payload.slug = slugify(payload.name, { lower: true, strict: true });
            }

            // Upload logo if file is attached
            if (req.file) {
                const uploadResult = await fileUploadSvc.uploadFile(req.file.path, "/brand");
                payload.logo = {
                    publicId: uploadResult.publicId,
                    url: uploadResult.url,
                    thumbUrl: uploadResult.thumbUrl
                };
            }

            payload.createdBy = req.user._id;
            payload.updatedBy = req.user._id;

            return payload;
        } catch (exception) {
            throw exception;
        }
    }

    async createBrand(req) {
        const brandData = await this.transformToBrandData(req);
        const brand = await BrandModel.create(brandData);
        return brand;
    }

    async getAllRowByFilter(filter = {}, options = {}) {
        try {
            const page = parseInt(options.page) || 1;
            const limit = parseInt(options.limit) || 15;
            const sort = options.sort || { createdAt: -1 };
            const skip = (page - 1) * limit;

            const brands = await BrandModel.find(filter)
                .populate("createdBy", [])
                .populate("updatedBy", [])
                .sort(sort)
                .skip(skip)
                .limit(limit);

            const totalCount = await BrandModel.countDocuments(filter);

            return {
                data: brands,
                pagination: {
                    page,
                    limit,
                    total: totalCount,
                    totalPages: Math.ceil(totalCount / limit)
                }
            };
        } catch (exception) {
            throw exception;
        }
    }

    async updateBrand(req) {
        try {
            const brandId = req.params.brandId;
            const brand = await BrandModel.findById(brandId);

            if (!brand) {
                throw new Error("Brand not found");
            }

            const payload = { ...req.body };

            // Generate slug from name if name is updated
            if (payload.name) {
                payload.slug = slugify(payload.name, { lower: true, strict: true });
            }

            // Upload new logo if file is attached
            if (req.file) {
                const uploadResult = await fileUploadSvc.uploadFile(req.file.path, "/brand");
                payload.logo = {
                    publicId: uploadResult.publicId,
                    url: uploadResult.url,
                    thumbUrl: uploadResult.thumbUrl
                };
            }

            payload.updatedBy = req.loggedInUser._id;

            const updatedBrand = await BrandModel.findByIdAndUpdate(brandId, payload, { new: true });
            return updatedBrand;

        } catch (exception) {
            throw exception;
        }
    }

    async deleteBrand(brandId, loggedInUser) {
        try {
            const brand = await BrandModel.findById(brandId);

            if (!brand) {
                throw new Error("Brand not found");
            }

            // Restrict deletion only to admin or creator
            if (loggedInUser.role !== 'admin' && !brand.createdBy.equals(loggedInUser._id)) {
                throw new Error("Unauthorized to delete this brand");
            }

            // Delete logo from cloudinary if exists
            if (brand.logo && brand.logo.publicId) {
                await fileUploadSvc.deleteFile(brand.logo.publicId);
            }

            // Delete brand document
            await BrandModel.findByIdAndDelete(brandId);

            return { deleted: true, brandId };
        } catch (exception) {
            throw exception;
        }
    }
}

const brandService = new BrandService();
module.exports = { brandService };
