const fs = require("fs");
const deleteFile= (filepath) =>{
    if (fs.existsSync(filepath)){
        return fs.unlink(filepath, callback)
    }
    return false;
}

module.exports ={
    deleteFile
}