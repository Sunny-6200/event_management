// backend/routes/eventRoutes.js
const express = require('express');
const router = express.Router();
const publicRouter = express.Router();
const Event = require('../models/Event');
const EventType = require('../models/EventType');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Cau hinh multer (giu nguyen)
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);
        if (extname && mimetype) {
            return cb(null, true);
        } else {
            cb('Only image files are accepted (jpeg, jpg, png)!');
        }
    },
    limits: { fileSize: 5 * 1024 * 1024 },
});

// Public routes: get events with search
publicRouter.get('/', async (req, res) => {
    try {
        const { eventType, typeCode, page = 1, limit = 6, search } = req.query;
        const query = { status: 'Approved' };

        if (eventType) {
            query.eventType = eventType;
        }

        if (typeCode) {
            const eventType = await EventType.findOne({ typeCode }).lean();
            if (!eventType) {
                return res.status(404).json({ message: 'Event type does not exist' });
            }
            query.eventType = eventType._id;
        }

        if (search) {
            query.name = { $regex: search, $options: 'i' }; // Tim kiem khong phan biet hoa thuong
        }

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        const totalEvents = await Event.countDocuments(query);
        const events = await Event.find(query)
            .populate('eventType')
            .skip(skip)
            .limit(limitNum)
            .lean();

        res.json({
            events: events || [],
            currentPage: pageNum,
            totalPages: Math.ceil(totalEvents / limitNum),
            totalEvents,
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
            events: [],
            currentPage: 1,
            totalPages: 1,
            totalEvents: 0,
        });
    }
});


// Giu nguyen cac route khac
publicRouter.get('/:id', async (req, res) => {
    try {
        const event = await Event.findById(req.params.id).populate('eventType').lean();
        if (!event || event.status !== 'Approved') {
            return res.status(404).json({ message: 'Event khong ton tai hoac chua duoc phe duyet' });
        }
        res.json(event);
    } catch (error) {
        console.error('Error while lay chi tiet su kien:', error);
        res.status(500).json({ message: 'Error server', error });
    }
});


// Admin route: get all events with pagination
router.get('/', async (req, res) => {
    try {
        const { page = 1, limit = 3 } = req.query; // Mac dinh page=1, limit=3
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        // Get total events
        const totalEvents = await Event.countDocuments();

        // Get events with pagination
        const events = await Event.find()
            .populate('eventType')
            .skip(skip)
            .limit(limitNum)
            .lean();

        res.json({
            events: events || [], // Dam bao events luon la mang
            currentPage: pageNum,
            totalPages: Math.ceil(totalEvents / limitNum),
            totalEvents,
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
            events: [], // Tra ve mang rong neu co loi
            currentPage: 1,
            totalPages: 1,
            totalEvents: 0,
        });
    }
});

// Route admin: Add Event moi
router.post('/', upload.single('image'), async (req, res) => {
    const { name, eventType, date, location, description, status } = req.body;
    try {
        const event = new Event({
            name,
            eventType,
            date,
            location,
            description,
            status: status || 'Pending',
            image: req.file ? `/uploads/${req.file.filename}` : null,
        });

        const newEvent = await event.save();
        const populatedEvent = await Event.findById(newEvent._id).populate('eventType');
        res.status(201).json(populatedEvent);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Route admin: Update su kien
router.put('/:id', upload.single('image'), async (req, res) => {
    const { id } = req.params;
    const { name, eventType, date, location, description, status } = req.body;

    try {
        const event = await Event.findById(id);
        if (!event) {
            return res.status(404).json({ message: 'Event khong ton tai' });
        }

        event.name = name || event.name;
        event.eventType = eventType || event.eventType;
        event.date = date || event.date;
        event.location = location || event.location;
        event.description = description || event.description;
        event.status = status || event.status;
        if (req.file) {
            if (event.image) {
                const oldImagePath = path.join(__dirname, '..', event.image);
                if (fs.existsSync(oldImagePath)) {
                    fs.unlinkSync(oldImagePath);
                }
            }
            event.image = `/uploads/${req.file.filename}`;
        }

        const updatedEvent = await event.save();
        const populatedEvent = await Event.findById(updatedEvent._id).populate('eventType');
        res.json(populatedEvent);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Route admin: Delete su kien
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const event = await Event.findById(id);
        if (!event) {
            return res.status(404).json({ message: 'Event khong ton tai' });
        }

        if (event.image) {
            const imagePath = path.join(__dirname, '..', event.image);
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }

        await event.deleteOne();
        res.json({ message: 'Delete su kien thanh cong' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Route admin: Update trang thai su kien
router.patch('/:id/status', async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!['Pending', 'Approved', 'Cancel'].includes(status)) {
        return res.status(400).json({ message: 'Status khong hop le' });
    }

    try {
        const event = await Event.findById(id);
        if (!event) {
            return res.status(404).json({ message: 'Event khong ton tai' });
        }

        event.status = status;
        const updatedEvent = await event.save();
        const populatedEvent = await Event.findById(updatedEvent._id).populate('eventType');
        res.json(populatedEvent);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = { router, publicRouter };