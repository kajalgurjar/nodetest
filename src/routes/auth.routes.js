const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth.middleware');
const validate = require('../middleware/validation.middleware');
const { registerSchema, loginSchema } = require('../utils/validation.schemas');
const AuthController = require('../controllers/auth.controller');

// Register new user
router.post('/register', validate(registerSchema), AuthController.register);

// Login user
router.post('/login', validate(loginSchema), AuthController.login);

module.exports = router;