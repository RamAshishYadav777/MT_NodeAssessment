const Joi = require('joi');

exports.categorySchema = Joi.object({
    name: Joi.string().required().min(3).max(100).trim().messages({
        'string.empty': 'Category name is required.',
        'string.min': 'Category name should be at least 3 characters.',
    }),
    slug: Joi.string().allow('', null)
});

exports.productSchema = Joi.object({
    name: Joi.string().required().min(3).max(100).trim().messages({
        'string.empty': 'Product name is required.',
        'string.min': 'Product name should be at least 3 characters.',
    }),
    category: Joi.string().required().messages({
        'string.empty': 'Please select a category.',
    }),
    description: Joi.string().required().min(10).messages({
        'string.empty': 'Description is required.',
        'string.min': 'Description should be at least 10 characters long.',
    }),
    slug: Joi.string().allow('', null)
});
