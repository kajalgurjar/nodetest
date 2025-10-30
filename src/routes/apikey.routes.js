const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth.middleware');
const ApiKeyController = require('../controllers/apikey.controller');

// All routes require authentication
router.use(auth);

// Create new API key
router.post('/', ApiKeyController.createApiKey);

// List all API keys for the authenticated user
router.get('/', ApiKeyController.listApiKeys);

// Revoke an API key
router.delete('/:id', ApiKeyController.revokeApiKey);

// Update API key details
router.patch('/:id', ApiKeyController.updateApiKey);

module.exports = router;