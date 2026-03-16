const fs = require('fs');
require('dotenv').config();

console.log(" .env loaded");

if (fs.existsSync(".env")) {
    console.log(" .env file FOUND");
} else {
    console.log(" .env file NOT found in this directory");
}

console.log("MONGODB_URL =", process.env.MONGODB_URL);
