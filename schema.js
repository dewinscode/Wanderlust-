const Joi = require("joi");
const { categoryValues } = require("./utils/categories.js");

module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().trim().min(3).max(120).required(),
    description: Joi.string().trim().min(10).max(2000).required(),
    location: Joi.string().trim().min(2).max(120).required(),
    country: Joi.string().trim().min(2).max(80).required(),
    price: Joi.number().min(0).max(10000000).required(),
    category: Joi.string()
      .valid(...categoryValues)
      .required(),
  }).required(),
});

module.exports.reviewSchema = Joi.object({
  review: Joi.object({
    rating: Joi.number().integer().required().min(1).max(5),
    comment: Joi.string().trim().min(3).max(1000).required(),
  }).required(),
});
