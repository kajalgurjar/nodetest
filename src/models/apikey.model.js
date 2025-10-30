const mongoose = require('mongoose');

const apiKeySchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    keyHash: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    expiresAt: {
        type: Date,
        required: true
    },
    lastUsed: {
        type: Date,
        default: null
    },
    isActive: {
        type: Boolean,
        default: true
    },
    permissions: [{
        type: String,
        enum: ['READ', 'WRITE', 'ADMIN'],
        default: ['READ']
    }]
}, {
    timestamps: true
});

// Index for faster queries
apiKeySchema.index({ keyHash: 1 });
apiKeySchema.index({ userId: 1 });
apiKeySchema.index({ expiresAt: 1 });

module.exports = mongoose.model('ApiKey', apiKeySchema);