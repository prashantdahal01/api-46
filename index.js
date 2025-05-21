const http = require("http");
const app = require("./src/config/express.config")

// const httpServer = http.createServer((request, response) =>{
//     response.end("HEllo here")

// }
// );


//port 
// 0-2^16-1 ~ 1024
// 
const httpServer = http.createServer(app);
const port = 8080;
const host = '127.0.0.1'

httpServer.listen(8080, '127.0.0.1' , () => {
    console.log(`URL: http://${host}:${port}`)
    console.log("Server is Running..." + port)
    console.log("Press CTRL+C to disconnect...")
})
