const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { auth, adminOnly } = require('../middleware/auth');

// Public routes de khach hang gui yeu cau dat lich
router.post('/public', bookingController.createBooking);

// Route bao ve de admin quan ly dat lich
router.get('/', auth, adminOnly, bookingController.getBookings);
router.put('/:id/approve', auth, adminOnly, bookingController.approveBooking);
router.put('/:id/reject', auth, adminOnly, bookingController.rejectBooking);

module.exports = router;