const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    items: [{
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        }
    }]
}, {
    timestamps: true
});

// Method to calculate total
cartSchema.methods.calculateTotal = async function() {
    await this.populate('items.productId');
    return this.items.reduce((total, item) => {
        return total + (item.productId.price * item.quantity);
    }, 0);
};

module.exports = mongoose.model('Cart', cartSchema);