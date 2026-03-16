// src/service/fileupload.service.js

class FileUploadService {
    constructor(cloudinaryInstance) {
        this.uploadSvc = cloudinaryInstance;
    }

    async uploadFile(filepath, dir = '/') {
        try {
            return await this.uploadSvc.fileupload(filepath, dir);
        } catch (exception) {
            throw exception;
        }
    }

    async deleteFile(publicId) {
        try {
            if (!publicId) {
                return null;
            }

            return await this.uploadSvc.deleteFile(publicId);
        } catch (exception) {
            throw exception;
        }
    }
}

module.exports = FileUploadService;
