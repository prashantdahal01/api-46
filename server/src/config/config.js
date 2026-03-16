require("dotenv").config(); // Make sure this is at the top!

const CloudinaryConfig = {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
    apiKey: process.env.CLOUDINARY_API_KEY,
};

SMTPConfig = {
  provider: 'gmail',
  user: 'prabeshdahal99@gmail.com',
  password: 'xtngdoszlpvduqrr',  // 16-char app password from Google
  from: 'prabeshdahal99@gmail.com',
};


const AppConfig = {
    feURL: process.env.FRONTEND_URL || "http://127.0.0.1:8080",
    jwttokenSecret: process.env.JWT_SECRET
};

const mongoConfig = {
    url: process.env.MONGODB_URL,
    dbName: process.env.MONGODB_NAME
};

// Optional sanity check:
if (!SMTPConfig.user || !SMTPConfig.password) {
    console.warn("Warning: SMTP user or password is missing in env config!");
}

module.exports = {
    CloudinaryConfig,
    SMTPConfig,
    AppConfig,
    mongoConfig
};
