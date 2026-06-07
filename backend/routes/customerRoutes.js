// backend/routes/customerRoutes.js
const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');

// Get customer list
router.get('/', async (req, res) => {
    try {
        const customers = await Customer.find();
        res.json(customers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add new customer
router.post('/', async (req, res) => {
    const { customerCode, fullName, phone, email, address } = req.body;
    try {
        const existingCustomer = await Customer.findOne({ customerCode });
        if (existingCustomer) {
            return res.status(400).json({ message: 'Ma khach hang da ton tai' });
        }

        const customer = new Customer({
            customerCode,
            fullName,
            phone,
            email,
            address,
        });

        const newCustomer = await customer.save();
        res.status(201).json(newCustomer);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update thong tin khach hang
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { customerCode, fullName, phone, email, address } = req.body;

    try {
        const customer = await Customer.findById(id);
        if (!customer) {
            return res.status(404).json({ message: 'Customer does not exist' });
        }

        // Check whether the new customer code is duplicated
        const existingCustomer = await Customer.findOne({ customerCode, _id: { $ne: id } });
        if (existingCustomer) {
            return res.status(400).json({ message: 'Ma khach hang da ton tai' });
        }

        customer.customerCode = customerCode;
        customer.fullName = fullName;
        customer.phone = phone;
        customer.email = email;
        customer.address = address;

        const updatedCustomer = await customer.save();
        res.json(updatedCustomer);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete khach hang
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const customer = await Customer.findById(id);
        if (!customer) {
            return res.status(404).json({ message: 'Customer does not exist' });
        }

        await customer.deleteOne();
        res.json({ message: 'Delete khach hang thanh cong' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;