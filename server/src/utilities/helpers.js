const fs = require("fs");

const deleteFile = (filepath) => {
    if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
        return true;
    }
    return false;
};

const rendomStringGenerate = (length = 10) => {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const len = characters.length;
    let result = '';
    for (let i = 0; i < length; i++) {
        const posnum = Math.floor(Math.random() * len);
        result += characters[posnum];
    }
    return result;
};

module.exports = {
    deleteFile,
    rendomStringGenerate
};
