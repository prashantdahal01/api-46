const CloudinaryService = require('./cloudinary.service');

class FileUploadService {
    uploadSvc;

    constructor(CloudinarySvc) {
        this.uploadSvc = CloudinarySvc;
    }

    async uploadFile(Filepath, dir = '/') {
        try {
            return await this.uploadSvc.fileupload(Filepath, dir);
        } catch (exception) {
            throw exception;
        }
    }
}

module.exports = FileUploadService;
