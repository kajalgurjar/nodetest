const express = require('express');
const router = express.Router();
const { auth, adminOnly } = require('../middleware/auth.middleware');
const validate = require('../middleware/validation.middleware');
const { productSchema } = require('../utils/validation.schemas');
const ProductController = require('../controllers/product.controller');

// Public routes
router.get('/', ProductController.getProducts);

// Admin routes
router.post('/', auth, adminOnly, validate(productSchema), ProductController.createProduct);
router.put('/:id', auth, adminOnly, validate(productSchema), ProductController.updateProduct);
router.delete('/:id', auth, adminOnly, ProductController.deleteProduct);

module.exports = router;