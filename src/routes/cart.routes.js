const express = require('express');
const router = express.Router();
const { auth, userOnly } = require('../middleware/auth.middleware');
const validate = require('../middleware/validation.middleware');
const { cartItemSchema } = require('../utils/validation.schemas');
const CartController = require('../controllers/cart.controller');

router.use(auth, userOnly);

router.get('/', CartController.getCart);
router.post('/items', validate(cartItemSchema), CartController.addToCart);
router.delete('/items/:productId', CartController.removeFromCart);

module.exports = router;