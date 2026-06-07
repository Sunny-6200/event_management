// backend/controllers/bookingController.js
const Booking = require('../models/Booking');
const nodemailer = require('nodemailer');

// Configure nodemailer
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for port 465, false for other ports such as 587
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

// Create a new booking (client)
exports.createBooking = async (req, res) => {
    try {
        const { customerName, email, eventType, eventDate } = req.body;
        const booking = new Booking({
            customerName,
            email,
            eventType,
            eventDate,
        });
        await booking.save();
        res.status(201).json(booking);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Get bookings (admin) with pagination
exports.getBookings = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1; // Current page, defaults to 1
        const limit = parseInt(req.query.limit) || 5; // Bookings per page, defaults to 5
        const skip = (page - 1) * limit; // Bookings to skip

        // Get total bookings
        const totalBookings = await Booking.countDocuments();

        // Get bookings with pagination
        const bookings = await Booking.find()
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 }); // Sort by creation date, newest first

        res.json({
            bookings,
            currentPage: page,
            totalPages: Math.ceil(totalBookings / limit),
            totalBookings,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Approve booking (admin)
exports.approveBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) {
            return res.status(404).json({ message: 'Book Now khong ton tai' });
        }
        if (booking.status !== 'Pending') {
            return res.status(400).json({ message: 'Book Now da duoc xu ly' });
        }

        booking.status = 'Approved';
        await booking.save();

        // Send approval notification email
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: booking.email,
            subject: 'Booking Approval Notification from EventPro',
            text: `Hello ${booking.customerName},\n\nWe are pleased to inform you that your booking request for the event "${booking.eventType}" on ${booking.eventDate.toLocaleDateString()} has been approved.\n\nSincerely,\nEventPro Team`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px; background-color: #f9f9f9;">
                    <!-- Header with logo -->
                    <div style="text-align: center; padding-bottom: 20px;">
                        <img src="https://drive.google.com/uc?export=download&id=YOUR_LOGO_ID" alt="EventPro Logo" style="max-width: 150px; height: auto;">
                        <p style="color: #777; font-size: 12px; margin: 5px 0;">(Logo EventPro)</p>
                    </div>
                    <!-- Title -->
                    <h2 style="color: #007bff; text-align: center; margin-bottom: 20px;">Hello ${booking.customerName},</h2>
                    <!-- Content chinh -->
                    <p style="color: #333; font-size: 16px; line-height: 1.6; text-align: center;">We are pleased to inform you that your booking request for the event "${booking.eventType}" on ${booking.eventDate.toLocaleDateString()} has been approved.</p>
                    <!-- Signature -->
                    <p style="color: #333; font-size: 16px; line-height: 1.6; text-align: center;">Sincerely,</p>
                    <p style="color: #007bff; font-size: 16px; font-weight: bold; margin: 0; text-align: center;">EventPro Team</p>
                    <!-- Footer -->
                    <div style="text-align: center; padding-top: 20px; border-top: 1px solid #e0e0e0; margin-top: 20px;">
                        <p style="color: #777; font-size: 14px; margin: 5px 0;">© 2025 EventPro. All rights reserved.</p>
                        <p style="color: #777; font-size: 14px; margin: 5px 0;">
                            <a href="https://yourwebsite.com" style="color: #007bff; text-decoration: none;">Visit our website</a> | 
                            <a href="mailto:support@eventpro.com" style="color: #007bff; text-decoration: none;">Contact us</a>
                        </p>
                    </div>
                </div>
            `,
        };

        await transporter.sendMail(mailOptions);
        console.log(`Approval email was sent to ${booking.email} at ${new Date().toISOString()}`);

        res.json(booking);
    } catch (error) {
        console.error(`Error sending email: ${error.message}`);
        res.status(500).json({ message: 'Error while phe duyet dat lich: ' + error.message });
    }
};

// Reject booking (admin)
exports.rejectBooking = async (req, res) => {
    try {
        const { reason } = req.body; // Ly do tu choi
        const booking = await Booking.findById(req.params.id);
        if (!booking) {
            return res.status(404).json({ message: 'Book Now khong ton tai' });
        }
        if (booking.status !== 'Pending') {
            return res.status(400).json({ message: 'Book Now da duoc xu ly' });
        }

        booking.status = 'Rejected';
        booking.rejectReason = reason || 'Not provided';
        await booking.save();

        // Send rejection notification email
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: booking.email,
            subject: 'Booking Rejection Notification from EventPro',
            text: `Hello ${booking.customerName},\n\nChung toi rat tiec phai thong bao rang yeu cau dat lich cua ban cho su kien "${booking.eventType}" on ${booking.eventDate.toLocaleDateString()} has been rejected.\nLy do: ${booking.rejectReason}.\n\nSincerely,\nEventPro Team`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px; background-color: #f9f9f9;">
                    <!-- Header with logo -->
                    <div style="text-align: center; padding-bottom: 20px;">
                        <img src="https://drive.google.com/uc?export=download&id=YOUR_LOGO_ID" alt="EventPro Logo" style="max-width: 150px; height: auto;">
                        <p style="color: #777; font-size: 12px; margin: 5px 0;">(Logo EventPro)</p>
                    </div>
                    <!-- Title -->
                    <h2 style="color: #007bff; text-align: center; margin-bottom: 20px;">Hello ${booking.customerName},</h2>
                    <!-- Content chinh -->
                    <p style="color: #333; font-size: 16px; line-height: 1.6; text-align: center;">Chung toi rat tiec phai thong bao rang yeu cau dat lich cua ban cho su kien "${booking.eventType}" on ${booking.eventDate.toLocaleDateString()} has been rejected.</p>
                    <p style="color: #333; font-size: 16px; line-height: 1.6; text-align: center;">Ly do: ${booking.rejectReason}.</p>
                    <!-- Signature -->
                    <p style="color: #333; font-size: 16px; line-height: 1.6; text-align: center;">Sincerely,</p>
                    <p style="color: #007bff; font-size: 16px; font-weight: bold; margin: 0; text-align: center;">EventPro Team</p>
                    <!-- Footer -->
                    <div style="text-align: center; padding-top: 20px; border-top: 1px solid #e0e0e0; margin-top: 20px;">
                        <p style="color: #777; font-size: 14px; margin: 5px 0;">© 2025 EventPro. All rights reserved.</p>
                        <p style="color: #777; font-size: 14px; margin: 5px 0;">
                            <a href="https://yourwebsite.com" style="color: #007bff; text-decoration: none;">Visit our website</a> | 
                            <a href="mailto:support@eventpro.com" style="color: #007bff; text-decoration: none;">Contact us</a>
                        </p>
                    </div>
                </div>
            `,
        };

        await transporter.sendMail(mailOptions);
        console.log(`Rejection email was sent to ${booking.email} at ${new Date().toISOString()}`);

        res.json(booking);
    } catch (error) {
        console.error(`Error sending email: ${error.message}`);
        res.status(500).json({ message: 'Error while tu choi dat lich: ' + error.message });
    }
};