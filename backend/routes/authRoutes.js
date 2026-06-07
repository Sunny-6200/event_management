const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const validator = require('validator');

// Login
const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        // Validation
        if (!email || !validator.isEmail(email)) {
            return res.status(400).json({ message: 'Invalid email' });
        }
        if (!password || password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Incorrect email or password' });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Incorrect email or password' });
        }

        // Create token
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({
            token,
            user: {
                id: user._id,
                email: user.email,
                role: user.role,
            },
        });
    } catch (err) {
        console.error('Error while logging in:', err.message);
        res.status(500).json({ message: err.message });
    }
};

// Sign Up (chi cho customer)
const register = async (req, res) => {
    const { username, email, password, fullName, phone, address } = req.body;
    try {
        // Validation
        if (!username || username.length < 3) {
            return res.status(400).json({ message: 'Username phai co it nhat 3 ky tu' });
        }
        if (!email || !validator.isEmail(email)) {
            return res.status(400).json({ message: 'Invalid email' });
        }
        if (!password || password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }
        const normalizedPhone = phone ? phone.replace(/[^\d+]/g, '') : '';
        if (phone && !/^\+?\d{7,15}$/.test(normalizedPhone)) {
            return res.status(400).json({ message: 'Please enter a valid phone number' });
        }

        // Check duplicate email
        const emailExists = await User.findOne({ email });
        if (emailExists) {
            return res.status(400).json({ message: 'Email already exists' });
        }

        // Check duplicate username
        const usernameExists = await User.findOne({ username });
        if (usernameExists) {
            return res.status(400).json({ message: 'Username da ton tai' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({
            username,
            email,
            password: hashedPassword,
            fullName,
            phone,
            address,
            role: 'customer',
        });
        await user.save();

        // Create token
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.status(201).json({
            token,
            user: {
                id: user._id,
                email: user.email,
                role: user.role,
            },
        });
    } catch (err) {
        console.error('Error while registering:', err.message);
        res.status(500).json({ message: err.message });
    }
};

// Attach routes to the router
router.post('/login', login);
router.post('/register', register);

// Xuat router
module.exports = router;
