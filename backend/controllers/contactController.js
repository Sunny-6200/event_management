// backend/controllers/contactController.js
const Contact = require('../models/Contact');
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

// Get all contacts (admin) with pagination
exports.getContacts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1; // Current page, defaults to 1
        const limit = parseInt(req.query.limit) || 5; // Contacts per page, defaults to 5
        const skip = (page - 1) * limit; // Contacts to skip

        // Get total contacts
        const totalContacts = await Contact.countDocuments();

        // Get contacts with pagination
        const contacts = await Contact.find()
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 }); // Sort by creation date, newest first

        res.json({
            contacts,
            currentPage: page,
            totalPages: Math.ceil(totalContacts / limit),
            totalContacts,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create a new contact (client)
exports.createContact = async (req, res) => {
    try {
        const { name, email, message } = req.body;
        const contact = new Contact({
            name,
            email,
            message,
        });
        await contact.save();
        res.status(201).json(contact);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Reply to contact (admin)
exports.replyContact = async (req, res) => {
    try {
        const { replyMessage } = req.body;
        const contact = await Contact.findById(req.params.id);
        if (!contact) {
            return res.status(404).json({ message: 'Contact khong ton tai' });
        }
        if (contact.status !== 'Pending') {
            return res.status(400).json({ message: 'Contact da duoc xu ly' });
        }

        // Send email with the new format
        const logoUrl = `${process.env.SERVER_URL}/public/images/Logo.png`; // Use the backend URL
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: contact.email,
            subject: 'Reply from EventPro',
            text: `Hello ${contact.name},\n\nThank you for contacting us. Here is our reply:\n\n${replyMessage}\n\nSincerely,\nEventPro Team`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px; background-color: #f9f9f9;">
                    <!-- Header with logo -->
                    <div style="text-align: center; padding-bottom: 20px;">
                        <img src="${logoUrl}" alt="EventPro Logo" style="max-width: 150px; height: auto;">
                        <p style="color: #777; font-size: 12px; margin: 5px 0;">(Logo EventPro)</p>
                    </div>
                    <!-- Title -->
                    <h2 style="color: #007bff; text-align: center; margin-bottom: 20px;">Hello ${contact.name},</h2>
                    <!-- Content chinh -->
                    <p style="color: #333; font-size: 16px; line-height: 1.6; text-align: center;">Thank you for contacting us. Here is our reply:</p>
                    <div style="background-color: #ffffff; padding: 20px; border-radius: 5px; border: 1px solid #e0e0e0; margin: 20px 0;">
                        <p style="color: #555; font-size: 16px; line-height: 1.6; margin: 0;">${replyMessage}</p>
                    </div>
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
        console.log(`Email was sent to ${contact.email} at ${new Date().toISOString()}`);

        contact.status = 'Replied';
        await contact.save();
        res.json(contact);
    } catch (error) {
        console.error(`Error sending email: ${error.message}`);
        res.status(500).json({ message: 'Error sending email: ' + error.message });
    }
};

// Delete lien he (cho admin)
exports.deleteContact = async (req, res) => {
    try {
        const contact = await Contact.findById(req.params.id);
        if (!contact) {
            return res.status(404).json({ message: 'Contact khong ton tai' });
        }
        contact.status = 'Closed';
        await contact.save();
        await Contact.findByIdAndDelete(req.params.id);
        res.json({ message: 'Contact da duoc xoa' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};