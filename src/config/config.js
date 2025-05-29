require ("dotenv").config()
const CloudinaryConfig ={
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
    apiKey:process.env.CLOUDINARY_API_KEY
}