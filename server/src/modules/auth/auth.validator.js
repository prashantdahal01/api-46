const Joi = require('joi');

const RegisterUserDTO = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
    'any.only': 'Confirm password must match password',
  }),
  role: Joi.string().valid('customer', 'seller', 'admin').optional().default('customer'),
  address: Joi.string().min(5).max(100).allow(null, '').optional(),
  phone: Joi.string().min(10).max(15).allow(null, '').optional(),
  gender: Joi.string().valid('male', 'female', 'other').optional(),
  dob: Joi.date().less('now').optional(),
  image: Joi.string().uri().allow(null, '').optional().default(null),
  status: Joi.string().valid('active', 'inactive')
});

const LoginDTO = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
});

module.exports = {
  RegisterUserDTO,
  LoginDTO
};
