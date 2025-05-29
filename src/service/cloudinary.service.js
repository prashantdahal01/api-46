const { deleteFile } = require('../utilities/helpers')

const cloudinary = require('cloudinary').v2
class CloudinaryService {
    constructor() {
        cloudinary.config({
            cloud_name: CloudinaryConfig.cloudName,
            api_key: CloudinaryConfig.apiKey,
            api_secret: CloudinaryConfig.apiSecret
        })
    }


    fileupload = (filepath, dir = '/') => {
        try {
            const { public_id, secure_url } = await cloudinary.uploader.upload(filepath, {
                unique_filename: true,
                folder: "/api-46" + dir,
                format: "auto"
            })

           const response = cloudinary.url(public_id,
                {
                    transformation: [
                        { dpr: "auto", responsive: true, width: "auto", crop: "scale", angle: 20 },
                        { effect: "art:hokusai", border: "3px_solid_rgb:00390b", radius: 20 }
                    ]
                })

                //
                deleteFile(filepath)
                //return
                return {
                    publicId: public_id,
                    url:secure_url,
                    thumpUrl:response
                }
        } catch (exception) {
            console.log(exception)
            throw {
                code: 500,
                message: "File upload err",
                status: "CLOUDINARY_err"
            }
        }
    }


}

module.exports = CloudinaryService