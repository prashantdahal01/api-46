// ✅ Load environment variables from .env before anything else
require('dotenv').config();

const http = require("http");
const app = require("./src/config/express.config");

// DEBUG
console.log("DEBUG MONGODB_URL:", process.env.MONGODB_URL);


const port = 8080;
const host = '127.0.0.1';
const httpServer = http.createServer(app);

httpServer.listen(port, host, () => {
    console.log(`URL: http://${host}:${port}`);
    console.log("Server is Running..." + port);
    console.log("Press CTRL+C to disconnect...");
});
