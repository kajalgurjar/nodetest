const ApiKey = require('../models/apikey.model');
const { generateApiKey, createKeyExpiryDate, hashApiKey } = require('../config/apikey');

class ApiKeyController {
    static async createApiKey(req, res) {
        try {
            const { name, permissions = ['READ'] } = req.body;

            // Generate new API key
            const apiKey = generateApiKey();
            const keyHash = hashApiKey(apiKey);

            // Create API key document
            const apiKeyDoc = new ApiKey({
                userId: req.user._id,
                keyHash,
                name,
                permissions,
                expiresAt: createKeyExpiryDate()
            });

            await apiKeyDoc.save();

            // Only send the actual API key once
            res.status(201).json({
                message: 'API key created successfully',
                apiKey,
                name: apiKeyDoc.name,
                permissions: apiKeyDoc.permissions,
                expiresAt: apiKeyDoc.expiresAt
            });
        } catch (error) {
            console.error('Error creating API key:', error);
            res.status(500).json({
                error: 'Internal Server Error',
                message: 'Error creating API key'
            });
        }
    }

    static async listApiKeys(req, res) {
        try {
            const apiKeys = await ApiKey.find({ 
                userId: req.user._id 
            }).select('-keyHash');

            res.json({
                apiKeys: apiKeys.map(key => ({
                    id: key._id,
                    name: key.name,
                    permissions: key.permissions,
                    expiresAt: key.expiresAt,
                    lastUsed: key.lastUsed,
                    isActive: key.isActive,
                    createdAt: key.createdAt
                }))
            });
        } catch (error) {
            console.error('Error listing API keys:', error);
            res.status(500).json({
                error: 'Internal Server Error',
                message: 'Error listing API keys'
            });
        }
    }

    static async revokeApiKey(req, res) {
        try {
            const apiKey = await ApiKey.findOne({
                _id: req.params.id,
                userId: req.user._id
            });

            if (!apiKey) {
                return res.status(404).json({
                    error: 'Not Found',
                    message: 'API key not found'
                });
            }

            apiKey.isActive = false;
            await apiKey.save();

            res.json({
                message: 'API key revoked successfully'
            });
        } catch (error) {
            console.error('Error revoking API key:', error);
            res.status(500).json({
                error: 'Internal Server Error',
                message: 'Error revoking API key'
            });
        }
    }

    static async updateApiKey(req, res) {
        try {
            const { name, permissions } = req.body;
            
            const apiKey = await ApiKey.findOne({
                _id: req.params.id,
                userId: req.user._id,
                isActive: true
            });

            if (!apiKey) {
                return res.status(404).json({
                    error: 'Not Found',
                    message: 'API key not found'
                });
            }

            if (name) apiKey.name = name;
            if (permissions) apiKey.permissions = permissions;

            await apiKey.save();

            res.json({
                message: 'API key updated successfully',
                apiKey: {
                    id: apiKey._id,
                    name: apiKey.name,
                    permissions: apiKey.permissions,
                    expiresAt: apiKey.expiresAt,
                    lastUsed: apiKey.lastUsed
                }
            });
        } catch (error) {
            console.error('Error updating API key:', error);
            res.status(500).json({
                error: 'Internal Server Error',
                message: 'Error updating API key'
            });
        }
    }
}

module.exports = ApiKeyController;