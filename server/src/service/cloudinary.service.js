const { deleteFile } = require('../utilities/helpers');
const cloudinary = require('cloudinary').v2;
require('dotenv').config();

class CloudinaryService {
    constructor() {
        cloudinary.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET
        });
    }

    async fileupload(filepath, dir = '/') {
        try {
            const { public_id, secure_url } = await cloudinary.uploader.upload(filepath, {
                unique_filename: true,
                folder: "/api-46" + dir,
            });

            const transformedUrl = cloudinary.url(public_id, {
                transformation: [
                    { dpr: "auto", responsive: true, width: "auto", crop: "scale", angle: 20 },
                    { effect: "art:hokusai", border: "3px_solid_rgb:00390b", radius: 20 }
                ]
            });

            deleteFile(filepath); // delete local file

            return {
                publicId: public_id,
                url: secure_url,
                thumbUrl: transformedUrl
            };
        } catch (exception) {
            console.error("Cloudinary Upload Error:", exception);
            throw {
                code: 500,
                message: "File upload error",
                status: "CLOUDINARY_ERROR"
            };
        }
    }

    async deleteFile(publicId) {
        try {
            if (!publicId) {
                return null;
            }

            return await cloudinary.uploader.destroy(publicId);
        } catch (exception) {
            console.error("Cloudinary Delete Error:", exception);
            throw {
                code: 500,
                message: "File delete error",
                status: "CLOUDINARY_ERROR"
            };
        }
    }
}

module.exports = CloudinaryService;
