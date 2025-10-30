const OrderService = require('../services/order.service');
const Cart = require('../models/cart.model');
const Order = require('../models/order.model');

class OrderController {
    static async createOrder(req, res) {
        try {
            const cart = await Cart.findOne({ userId: req.user._id });
            if (!cart || cart.items.length === 0) {
                return res.status(400).json({ error: 'Cart is empty' });
            }

            const order = await OrderService.createOrder(req.user._id, cart._id);
            res.status(201).json(order);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    static async processPayment(req, res) {
        try {
            const { transactionId } = req.body;
            if (!transactionId) {
                return res.status(400).json({ error: 'Transaction ID is required' });
            }

            const result = await OrderService.processPayment(req.params.id, {
                transactionId
            });

            res.json(result);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    static async getUserOrders(req, res) {
        try {
            const { page = 1, limit = 10 } = req.query;

            const orders = await Order.find({ userId: req.user._id })
                .sort({ createdAt: -1 })
                .limit(limit * 1)
                .skip((page - 1) * limit)
                .populate('items.productId');

            const count = await Order.countDocuments({ userId: req.user._id });

            res.json({
                orders,
                totalPages: Math.ceil(count / limit),
                currentPage: page
            });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    static async getOrderDetails(req, res) {
        try {
            const order = await Order.findOne({
                _id: req.params.id,
                userId: req.user._id
            }).populate('items.productId');

            if (!order) {
                return res.status(404).json({ error: 'Order not found' });
            }

            res.json(order);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    static async getAllOrders(req, res) {
        try {
            const { page = 1, limit = 10, status } = req.query;
            const query = status ? { status } : {};

            const orders = await Order.find(query)
                .sort({ createdAt: -1 })
                .limit(limit * 1)
                .skip((page - 1) * limit)
                .populate('userId', 'name email')
                .populate('items.productId');

            const count = await Order.countDocuments(query);

            res.json({
                orders,
                totalPages: Math.ceil(count / limit),
                currentPage: page
            });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    static async updateOrderStatus(req, res) {
        try {
            const order = await Order.findById(req.params.id);
            if (!order) {
                return res.status(404).json({ error: 'Order not found' });
            }

            if (order.status !== 'PAID' && req.body.status === 'SHIPPED') {
                return res.status(400).json({ error: 'Order must be paid before shipping' });
            }

            if (order.status !== 'SHIPPED' && req.body.status === 'DELIVERED') {
                return res.status(400).json({ error: 'Order must be shipped before delivery' });
            }

            order.status = req.body.status;
            await order.save();

            res.json(order);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
}

module.exports = OrderController;