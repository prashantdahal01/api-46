const FileUploadService = require("../../service/fileupload.service");
const CloudinaryService = require("../../service/cloudinary.service");
const ProductModel = require("./product.model");
const slugify = require("slugify");
const { userRoles } = require("../../config/constant");
const { rendomStringGenerate } = require("../../utilities/helpers");

const fileUploadSvc = new FileUploadService(new CloudinaryService());

class ProductService {
    async transformToProductData(req) {
        try {
            const payload = { ...req.body };

            // Product images
            payload.images = [];
            if (req.files) {
                const uploadPromises = req.files.map((image) =>
                    fileUploadSvc.uploadFile(image.path, "/products")
                );
                const results = await Promise.allSettled(uploadPromises); // ✅ Fixed variable name

                results.forEach((result) => {
                    if (result.status === "fulfilled") {
                        payload.images.push(result.value);
                    }
                });
            }

            // Price calculation
            payload.price = payload.price * 100;
            payload.afterDiscount = payload.price - (payload.price * (payload.discount || 0) / 100);

            // Generate slug
            if (payload.name) {
                payload.slug = slugify(payload.name + "_" + rendomStringGenerate(10), { lower: true, strict: true });
            }

            // Handle nullable foreign keys
            payload.category = (!payload.category || payload.category === "null") ? null : payload.category;
            payload.brand = (!payload.brand || payload.brand === "null") ? null : payload.brand;

            // Assign seller if role is SELLER
            if (req.loggedInUser?.role === userRoles.SELLER) {
                payload.seller = req.loggedInUser._id;
            }

            // createdBy / updatedBy (for admin/manual call)
            if (req.user) {
                payload.createdBy = req.user._id;
                payload.updatedBy = req.user._id;
            }

            return payload;
        } catch (exception) {
            throw exception;
        }
    }

    async createProduct(req) {
        const productData = await this.transformToProductData(req);
        const product = await ProductModel.create(productData);
        return product;
    }

    async getAllRowByFilter(filter = {}, options = {}) {
        try {
            const page = parseInt(options.page) || 1;
            const limit = parseInt(options.limit) || 15;
            const sort = options.sort || { createdAt: -1 };
            const skip = (page - 1) * limit;

            const products = await ProductModel.find(filter)
                .populate("createdBy", [])
                .populate("updatedBy", [])
                .sort(sort)
                .skip(skip)
                .limit(limit);

            const totalCount = await ProductModel.countDocuments(filter);

            return {
                data: products,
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

    // ✅ NEW METHOD
    async getSingleRowByFilter(filter) {
        const product = await ProductModel.findOne(filter);
        return product;
    }

    async deleteProduct(productId, loggedInUser) {
        try {
            const product = await ProductModel.findById(productId);

            if (!product) {
                throw new Error("Product not found");
            }

            const isAdmin = loggedInUser?.role === userRoles.ADMIN;
            const isOwner = product.createdBy?.equals(loggedInUser?._id);
            const isSellerOwner = product.seller?.equals(loggedInUser?._id);

            if (!isAdmin && !isOwner && !isSellerOwner) {
                throw new Error("Unauthorized to delete this product");
            }

            if (Array.isArray(product.images) && product.images.length) {
                const deletions = product.images
                    .filter((image) => image?.publicId)
                    .map((image) => fileUploadSvc.deleteFile(image.publicId));

                await Promise.allSettled(deletions);
            }

            await ProductModel.findByIdAndDelete(productId);

            return { deleted: true, productId };
        } catch (exception) {
            throw exception;
        }
    }
}

const productService = new ProductService();
module.exports = { productService };
