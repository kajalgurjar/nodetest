const express = require('express');
const router = express.Router();
const { auth, adminOnly } = require('../middleware/auth.middleware');
const validate = require('../middleware/validation.middleware');
const { orderStatusSchema } = require('../utils/validation.schemas');
const OrderController = require('../controllers/order.controller');

router.use(auth);

// User routes
router.post('/checkout', OrderController.createOrder);
router.post('/:id/pay', OrderController.processPayment);
router.get('/', OrderController.getUserOrders);
router.get('/:id', OrderController.getOrderDetails);

// Admin routes
router.get('/admin/orders', adminOnly, OrderController.getAllOrders);
router.patch('/admin/orders/:id/status', 
    adminOnly, 
    validate(orderStatusSchema), 
    OrderController.updateOrderStatus
);

module.exports = router;