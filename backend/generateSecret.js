// backend/generateSecret.js
const crypto = require('crypto');

// Create a random 32-byte string and convert it to hex
const secret = crypto.randomBytes(32).toString('hex');
console.log('Your JWT_SECRET:', secret);