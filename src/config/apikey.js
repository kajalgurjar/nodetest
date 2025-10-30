const crypto = require('crypto');

// API Key configuration
const API_KEY_CONFIG = {
    expiryDays: 30,
    keyLength: 32,
    algorithm: 'sha256',
    prefix: 'sk_'
};

// Generate a new API key
const generateApiKey = () => {
    const randomBytes = crypto.randomBytes(API_KEY_CONFIG.keyLength);
    const hash = crypto.createHash(API_KEY_CONFIG.algorithm);
    hash.update(randomBytes);
    return `${API_KEY_CONFIG.prefix}${hash.digest('hex')}`;
};

// Create expiry date for API key
const createKeyExpiryDate = () => {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + API_KEY_CONFIG.expiryDays);
    return expiryDate;
};

// Validate API key format
const isValidApiKeyFormat = (apiKey) => {
    return apiKey && 
           apiKey.startsWith(API_KEY_CONFIG.prefix) && 
           apiKey.length === (API_KEY_CONFIG.prefix.length + 64); // 64 is the length of sha256 hex
};

// Hash an API key for storage
const hashApiKey = (apiKey) => {
    const hash = crypto.createHash(API_KEY_CONFIG.algorithm);
    hash.update(apiKey);
    return hash.digest('hex');
};

// Compare API key with stored hash
const compareApiKey = (apiKey, storedHash) => {
    const hashedKey = hashApiKey(apiKey);
    return crypto.timingSafeEqual(
        Buffer.from(hashedKey, 'hex'),
        Buffer.from(storedHash, 'hex')
    );
};

module.exports = {
    generateApiKey,
    createKeyExpiryDate,
    isValidApiKeyFormat,
    hashApiKey,
    compareApiKey,
    API_KEY_CONFIG
};