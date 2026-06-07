const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Event = require('../models/Event');
const Blog = require('../models/Blog');
const Booking = require('../models/Booking');
const EventType = require('../models/EventType');

router.get('/stats', async (req, res) => {
    try {
        // Total Users, su kien, blog, va dat lich
        const totalUsers = await User.countDocuments();
        const totalEvents = await Event.countDocuments();
        const totalBlogs = await Blog.countDocuments();
        const totalBookings = await Booking.countDocuments();

        // Number of users by role
        const usersByRole = await User.aggregate([
            { $group: { _id: '$role', count: { $sum: 1 } } },
        ]);

        // Events by Type su kien
        const eventTypes = await EventType.find();
        const eventStats = await Promise.all(
            eventTypes.map(async (type) => {
                const count = await Event.countDocuments({ eventType: type.name });
                return { name: type.name, count };
            })
        );

        // Number of booking requests by month (last 12 months)
        const bookingStats = await Booking.aggregate([
            {
                $match: {
                    createdAt: {
                        $gte: new Date(new Date().setFullYear(new Date().getFullYear() - 1)), // Get data for the last 12 months
                    },
                },
            },
            {
                $group: {
                    _id: { $month: '$createdAt' },
                    count: { $sum: 1 },
                },
            },
            {
                $sort: { '_id': 1 },
            },
        ]);

        // Create a 12-month array with booking counts (0 if there is no data)
        const months = Array.from({ length: 12 }, (_, i) => i + 1); // [1, 2, ..., 12]
        const bookingStatsByMonth = months.map((month) => {
            const stat = bookingStats.find((s) => s._id === month);
            return stat ? stat.count : 0;
        });

        res.json({
            totalUsers,
            totalEvents,
            totalBlogs,
            totalBookings,
            usersByRole: usersByRole.map((role) => ({ role: role._id, count: role.count })), // Format the data
            eventStats,
            bookingStats: {
                labels: months.map((month) => `Month ${month}`),
                data: bookingStatsByMonth,
            },
        });
    } catch (error) {
        res.status(500).json({ message: 'Error while lay du lieu thong ke', error: error.message });
    }
});

module.exports = router;