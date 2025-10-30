const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    description: {
        type: String,
        required: true
    },
    availableStock: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    reservedStock: {
        type: Number,
        default: 0,
        min: 0
    }
}, {
    timestamps: true
});

// Virtual for total stock
productSchema.virtual('totalStock').get(function() {
    return this.availableStock + this.reservedStock;
});

// Method to reserve stock
productSchema.methods.reserveStock = async function(quantity) {
    if (this.availableStock < quantity) {
        throw new Error('Insufficient stock');
    }
    this.availableStock -= quantity;
    this.reservedStock += quantity;
    return this.save();
};

// Method to release reserved stock
productSchema.methods.releaseReservedStock = async function(quantity) {
    if (this.reservedStock < quantity) {
        throw new Error('Invalid reserved stock quantity');
    }
    this.reservedStock -= quantity;
    this.availableStock += quantity;
    return this.save();
};

// Method to confirm reserved stock (remove from reserved)
productSchema.methods.confirmReservedStock = async function(quantity) {
    if (this.reservedStock < quantity) {
        throw new Error('Invalid reserved stock quantity');
    }
    this.reservedStock -= quantity;
    return this.save();
};

module.exports = mongoose.model('Product', productSchema);