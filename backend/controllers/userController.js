// backend/controllers/userController.js
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const validator = require('validator');

// Ham kiem tra email va username trung lap
const checkDuplicate = async (field, value, excludeId) => {
    const query = { [field]: value };
    if (excludeId) {
        query._id = { $ne: excludeId };
    }
    const existing = await User.findOne(query);
    return existing;
};

// Get users with pagination and role filtering
exports.getUsers = async (req, res) => {
    try {
        const { page = 1, limit = 6, role } = req.query; // Mac dinh page=1, limit=6
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        // Create a query to filter by role if provided
        const query = {};
        if (role) {
            query.role = role;
        }

        // Get total users
        const totalUsers = await User.countDocuments(query);

        // Get users with pagination
        const users = await User.find(query)
            .select('-password')
            .skip(skip)
            .limit(limitNum)
            .lean();

        res.json({
            users: users || [], // Dam bao users luon la mang
            currentPage: pageNum,
            totalPages: Math.ceil(totalUsers / limitNum),
            totalUsers,
        });
    } catch (error) {
        console.error('Error while loading users:', error.message);
        res.status(500).json({
            message: error.message,
            users: [],
            currentPage: 1,
            totalPages: 1,
            totalUsers: 0,
        });
    }
};

// Cac ham khac giu nguyen
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        console.error('Error while lay thong tin nguoi dung hien tai:', error.message);
        res.status(500).json({ message: error.message });
    }
};

exports.updateMe = async (req, res) => {
    try {
        const { username, email, fullName, phone, address } = req.body;

        // Validation
        if (!username || username.length < 3) {
            return res.status(400).json({ message: 'Username phai co it nhat 3 ky tu' });
        }
        if (!email || !validator.isEmail(email)) {
            return res.status(400).json({ message: 'Invalid email' });
        }
        if (phone && !validator.isMobilePhone(phone, 'vi-VN')) {
            return res.status(400).json({ message: 'Phone Number khong hop le' });
        }

        const updates = { username, email, fullName, phone, address };

        const emailExists = await checkDuplicate('email', email, req.user.id);
        if (emailExists) {
            return res.status(400).json({ message: 'Email already exists' });
        }

        const usernameExists = await checkDuplicate('username', username, req.user.id);
        if (usernameExists) {
            return res.status(400).json({ message: 'Username da ton tai' });
        }

        const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true }).select('-password');
        res.json(user);
    } catch (error) {
        console.error('Error while cap nhat thong tin nguoi dung:', error.message);
        res.status(400).json({ message: error.message });
    }
};

exports.changePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword, confirmPassword } = req.body;

        // Validation
        if (!oldPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({ message: 'Please fill in all required fields' });
        }
        if (newPassword !== confirmPassword) {
            return res.status(400).json({ message: 'Password confirmation does not match' });
        }
        if (newPassword.length < 6) {
            return res.status(400).json({ message: 'New Password phai co it nhat 6 ky tu' });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Old Password khong dung' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await user.save();

        res.json({ message: 'Password changed successfully' });
    } catch (error) {
        console.error('Error while changing password:', error.message);
        res.status(400).json({ message: error.message });
    }
};

exports.createUser = async (req, res) => {
    try {
        const { username, email, password, fullName, phone, address, role } = req.body;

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
        if (phone && !validator.isMobilePhone(phone, 'vi-VN')) {
            return res.status(400).json({ message: 'Phone Number khong hop le' });
        }
        if (!['admin', 'staff', 'customer'].includes(role)) {
            return res.status(400).json({ message: 'Role khong hop le' });
        }

        const emailExists = await checkDuplicate('email', email);
        if (emailExists) {
            return res.status(400).json({ message: 'Email already exists' });
        }

        const usernameExists = await checkDuplicate('username', username);
        if (usernameExists) {
            return res.status(400).json({ message: 'Username da ton tai' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({
            username,
            email,
            password: hashedPassword,
            fullName,
            phone,
            address,
            role: role || 'customer',
        });
        await user.save();
        res.status(201).json(user);
    } catch (error) {
        console.error('Error while creating user:', error.message);
        res.status(400).json({ message: error.message });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const { username, email, fullName, phone, address, role } = req.body;

        // Validation
        if (!username || username.length < 3) {
            return res.status(400).json({ message: 'Username phai co it nhat 3 ky tu' });
        }
        if (!email || !validator.isEmail(email)) {
            return res.status(400).json({ message: 'Invalid email' });
        }
        if (phone && !validator.isMobilePhone(phone, 'vi-VN')) {
            return res.status(400).json({ message: 'Phone Number khong hop le' });
        }
        if (!['admin', 'staff', 'customer'].includes(role)) {
            return res.status(400).json({ message: 'Role khong hop le' });
        }

        const emailExists = await checkDuplicate('email', email, req.params.id);
        if (emailExists) {
            return res.status(400).json({ message: 'Email already exists' });
        }

        const usernameExists = await checkDuplicate('username', username, req.params.id);
        if (usernameExists) {
            return res.status(400).json({ message: 'Username da ton tai' });
        }

        const updateData = { username, email, fullName, phone, address, role };
        const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true }).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User does not exist' });
        }
        res.json(user);
    } catch (error) {
        console.error('Error while updating user:', error.message);
        res.status(400).json({ message: error.message });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User does not exist' });
        }
        res.json({ message: 'User deleted' });
    } catch (error) {
        console.error('Error while deleting user:', error.message);
        res.status(500).json({ message: error.message });
    }
};