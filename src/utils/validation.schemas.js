const Joi = require('joi');

// User validation schemas
const registerSchema = Joi.object({
    name: Joi.string().required().min(2).max(50),
    email: Joi.string().email().required(),
    password: Joi.string().required().min(6),
    role: Joi.string().valid('USER', 'ADMIN').default('USER')
});

const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
});

// Product validation schemas
const productSchema = Joi.object({
    name: Joi.string().required().min(2).max(100),
    price: Joi.number().required().min(0),
    description: Joi.string().required(),
    availableStock: Joi.number().required().min(0)
});

// Cart validation schemas
const cartItemSchema = Joi.object({
    productId: Joi.string().required().hex().length(24),
    quantity: Joi.number().required().min(1)
});

// Order validation schemas
const orderStatusSchema = Joi.object({
    status: Joi.string()
        .valid('SHIPPED', 'DELIVERED')
        .required()
});

// Payment validation schemas
const paymentSchema = Joi.object({
    transactionId: Joi.string().required().min(6)
});

// Pagination validation schema
const paginationSchema = Joi.object({
    page: Joi.number().min(1).default(1),
    limit: Joi.number().min(1).max(100).default(10),
    sort: Joi.string().valid('price', '-price', 'name', '-name'),
    status: Joi.string().valid('PENDING_PAYMENT', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED')
});

module.exports = {
    registerSchema,
    loginSchema,
    productSchema,
    cartItemSchema,
    orderStatusSchema,
    paymentSchema,
    paginationSchema
};