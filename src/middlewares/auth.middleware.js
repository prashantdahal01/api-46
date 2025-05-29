// src/middlewares/auth.middleware.js

const Checklogin = () => {
    return (req, res, next) => {
        try {
            console.log("I am in checklogin middleware");
            // You can attach req.user from token here if needed
            next();
        } catch (error) {
            next(error);
        }
    };
};

module.exports = Checklogin;
