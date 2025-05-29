// src/modules/home/home.controller.js

class HomeController {
    homePage = (req, res, next) => {
        const userData = req.body;
        

        res.json({
            data: userData,
            message: "I AM HERE",
            status: "OK",
            option: null
        });
    }
}

module.exports = new HomeController();
