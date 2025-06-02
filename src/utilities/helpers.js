const fs = require("fs");

const deleteFile = (filepath) => {
    if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
        return true;
    }
    return false;
};

module.exports = {
    deleteFile
};
