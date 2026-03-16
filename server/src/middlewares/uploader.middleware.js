const fs = require("fs");
const path = require("path");
const multer = require("multer");

const uploader = (type = 'image') => {
    const mystorage = multer.diskStorage({
        destination: (req, file, cb) => {
            let dirPath = "./public/uploads";
            if (!fs.existsSync(dirPath)) {
                fs.mkdirSync(dirPath, { recursive: true });
            }
            cb(null, dirPath);
        },
        filename: (req, file, cb) => {
            const sanitizedFilename = Date.now() + "-" + file.originalname.replace(/[^a-zA-Z0-9.-]/g, "_");
            cb(null, sanitizedFilename);
        }
    });

    let allowedExts, maxSize;

    if (type === 'doc') {
        allowedExts = ['pdf', 'doc', 'docx', 'csv', 'xls', 'xlsx', 'json'];
        maxSize = 5 * 1024 * 1024; // 5MB for documents
    } else {
        allowedExts = ['jpeg', 'png', 'jpg', 'gif', 'webp', 'bmp', 'svg', 'jfif'];
        maxSize = 3 * 1024 * 1024; // 3MB for images
    }

    const validateFileType = (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase().slice(1); // get extension without dot
        if (allowedExts.includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error("Unsupported file type! Allowed: " + allowedExts.join(", ")));
        }
    };

    return multer({
        storage: mystorage,
        fileFilter: validateFileType,
        limits: { fileSize: maxSize }
    });
};

module.exports = uploader;
