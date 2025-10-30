const Cart = require('../models/cart.model');

class CartController {
    static async getCart(req, res) {
        try {
            let cart = await Cart.findOne({ userId: req.user._id })
                .populate('items.productId');
            
            if (!cart) {
                cart = new Cart({ userId: req.user._id, items: [] });
                await cart.save();
            }

            const total = await cart.calculateTotal();
            res.json({ cart, total });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    static async addToCart(req, res) {
        try {
            let cart = await Cart.findOne({ userId: req.user._id });
            if (!cart) {
                cart = new Cart({ userId: req.user._id, items: [] });
            }

            const { productId, quantity } = req.body;
            const itemIndex = cart.items.findIndex(
                item => item.productId.toString() === productId
            );

            if (itemIndex > -1) {
                cart.items[itemIndex].quantity = quantity;
            } else {
                cart.items.push({ productId, quantity });
            }

            await cart.save();
            await cart.populate('items.productId');
            
            const total = await cart.calculateTotal();
            res.json({ cart, total });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    static async removeFromCart(req, res) {
        try {
            const cart = await Cart.findOne({ userId: req.user._id });
            if (!cart) {
                return res.status(404).json({ error: 'Cart not found' });
            }

            cart.items = cart.items.filter(
                item => item.productId.toString() !== req.params.productId
            );

            await cart.save();
            await cart.populate('items.productId');
            
            const total = await cart.calculateTotal();
            res.json({ cart, total });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
}

module.exports = CartController;