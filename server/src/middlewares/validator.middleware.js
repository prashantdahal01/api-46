const bodyValidator = (rules) => {
  return async (req, res, next) => {
    try {
      const payload = req.body;
      if (!payload) {
        throw {
          code: 400,
          message: "Request body is required",
          status: "BAD_REQUEST",
          details: null
        };
      }
      const validatedPayload = await rules.validateAsync(payload, {
        abortEarly: false,
        stripUnknown: true
      });

      req.body = validatedPayload;

      return next();
    } catch (exception) {
      // Prepare the error object to pass to error handling middleware
      let error = {
        code: 400,
        message: exception.message || "Validation failed",
        status: "BAD_REQUEST",
        details: {}
      };

      // If exception.details exists (from Joi validation), map errors
      if (exception.details && Array.isArray(exception.details)) {
        exception.details.forEach((errorObj) => {
          let field = errorObj.path.pop();
          error.details[field] = errorObj.message;
        });
      }

      // Pass the error to the next middleware
      return next(error);
    }
  };
};

module.exports = bodyValidator;
