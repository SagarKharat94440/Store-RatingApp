const Joi = require("joi")

const signupSchema = Joi.object({
  name: Joi.string().min(20).max(60).required(),
  email: Joi.string().email().required(),
  password: Joi.string()
    .min(8)
    .max(16)
    .pattern(new RegExp("^(?=.*[A-Z])(?=.*[!@#$%^&*])"))
    .required()
    .messages({
      "string.pattern.base":
        "Password must contain at least one uppercase letter and one special character",
    }),
  address: Joi.string().max(400).optional(),
})

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
})

const passwordUpdateSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string()
    .min(8)
    .max(16)
    .pattern(new RegExp("^(?=.*[A-Z])(?=.*[!@#$%^&*])"))
    .required()
    .messages({
      "string.pattern.base":
        "Password must contain at least one uppercase letter and one special character",
    }),
})

const addUserSchema = Joi.object({
  name: Joi.string().min(20).max(60).required(),
  email: Joi.string().email().required(),
  password: Joi.string()
    .min(8)
    .max(16)
    .pattern(new RegExp("^(?=.*[A-Z])(?=.*[!@#$%^&*])"))
    .required()
    .messages({
      "string.pattern.base":
        "Password must contain at least one uppercase letter and one special character",
    }),
  address: Joi.string().max(400).optional(),
  role: Joi.string().valid("admin", "user", "owner").required(),
})

const addStoreSchema = Joi.object({
  name: Joi.string().min(20).max(60).required(),
  email: Joi.string().email().required(),
  address: Joi.string().max(400).allow("").optional(),
  owner_id: Joi.alternatives().try(
    Joi.number().integer(),
    Joi.string().allow("").optional()
  ).optional(),
})

const ratingSchema = Joi.object({
  store_id: Joi.number().integer().required(),
  rating: Joi.number().integer().min(1).max(5).required(),
})

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body)
    if (error) {
      return res.status(400).json({
        error: "Validation failed",
        details: error.details.map((detail) => detail.message),
      })
    }
    next()
  }
}

module.exports = {
  validate,
  signupSchema,
  loginSchema,
  passwordUpdateSchema,
  addUserSchema,
  addStoreSchema,
  ratingSchema,
}
