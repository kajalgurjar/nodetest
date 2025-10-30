const ApiKey = require('../models/apikey.model');
const { isValidApiKeyFormat, compareApiKey } = require('../config/apikey');

const apiKeyAuth = async (req, res, next) => {
    try {
        // Get API key from header
        const apiKey = req.header('X-API-Key');
        
        if (!apiKey) {
            return res.status(401).json({ 
                error: 'Authentication Error', 
                message: 'API key is required' 
            });
        }

        // Validate API key format
        if (!isValidApiKeyFormat(apiKey)) {
            return res.status(401).json({ 
                error: 'Authentication Error', 
                message: 'Invalid API key format' 
            });
        }

        // Find active API key in database
        const apiKeyDoc = await ApiKey.findOne({ 
            isActive: true,
            expiresAt: { $gt: new Date() }
        });

        if (!apiKeyDoc) {
            return res.status(401).json({ 
                error: 'Authentication Error', 
                message: 'Invalid or expired API key' 
            });
        }

        // Verify API key
        if (!compareApiKey(apiKey, apiKeyDoc.keyHash)) {
            return res.status(401).json({ 
                error: 'Authentication Error', 
                message: 'Invalid API key' 
            });
        }

        // Update last used timestamp
        apiKeyDoc.lastUsed = new Date();
        await apiKeyDoc.save();

        // Attach API key info to request
        req.apiKey = {
            id: apiKeyDoc._id,
            userId: apiKeyDoc.userId,
            permissions: apiKeyDoc.permissions
        };

        next();
    } catch (error) {
        console.error('API Key authentication error:', error);
        res.status(500).json({ 
            error: 'Internal Server Error', 
            message: 'Error processing API key' 
        });
    }
};

// Middleware to check API key permissions
const requireApiPermission = (requiredPermission) => {
    return (req, res, next) => {
        if (!req.apiKey || !req.apiKey.permissions) {
            return res.status(401).json({ 
                error: 'Authentication Error', 
                message: 'No API key context found' 
            });
        }

        if (!req.apiKey.permissions.includes(requiredPermission) && 
            !req.apiKey.permissions.includes('ADMIN')) {
            return res.status(403).json({ 
                error: 'Permission Error', 
                message: `Required permission: ${requiredPermission}` 
            });
        }

        next();
    };
};

module.exports = {
    apiKeyAuth,
    requireApiPermission
};