// backend/hashPassword.js
const bcrypt = require('bcryptjs');

const password = 'admin123'; // Password you want to use
bcrypt.hash(password, 10, (err, hash) => {
    if (err) {
        console.error('Error hashing password:', err);
    } else {
        console.log('Hashed password:', hash);
    }
});