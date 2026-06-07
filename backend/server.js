const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { auth, adminOnly } = require('./middleware/auth');
const path = require('path');
const Setting = require('./models/Setting');

// Load environment variables from the .env file
dotenv.config();

// Initialize the Express app
const app = express();

// Enable trust proxy
app.set('trust proxy', 1);

// Ket noi toi database
const startServer = async () => {
    try {
        await connectDB();
        // Initialize default settings
        await initializeSettings();
        // Start the server
        const PORT = process.env.PORT || 5000;
        const server = app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

        // Handle server errors gracefully (e.g., EADDRINUSE)
        server.on('error', (err) => {
            if (err && err.code === 'EADDRINUSE') {
                console.error(`Port ${PORT} is already in use.`);
                process.exit(1);
            }
            console.error('Server encountered an error:', err);
            process.exit(1);
        });
    } catch (error) {
        console.error('Failed to connect to MongoDB:', error.message);
        process.exit(1);
    }
};

// Initialize default settings
const initializeSettings = async () => {
    try {
        const settingExists = await Setting.findOne();
        if (!settingExists) {
            const defaultSettings = new Setting({
                siteName: 'Event Management System',
                contactEmail: 'contact@example.com',
                contactPhone: '0123 456 789',
                logo: '',
            });
            await defaultSettings.save();
            console.log('Settings mac dinh da duoc tao!');
        }
    } catch (error) {
        console.error('Error creating default settings:', error);
    }
};

// Middleware CORS cho cac API routes
const corsOptions = {
    origin: process.env.NODE_ENV === 'production' ? 'https://your-frontend-domain.com' : 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'cache-control'],
    optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// Other middleware
app.use(express.json());
// Temporarily disable helmet to rule out interference with CORS headers
// app.use(helmet());

// Serve static files (images in the uploads folder) voi CORS
app.use('/uploads', (req, res, next) => {
    console.log(`Accessing /uploads route: ${req.method} ${req.url}`);
    // Set CORS headers explicitly
    res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');

    // Handle preflight OPTIONS requests
    if (req.method === 'OPTIONS') {
        console.log('Handling OPTIONS request for /uploads');
        return res.status(200).end();
    }

    // Log the headers being sent
    console.log('Response headers for /uploads:', res.getHeaders());
    next();
}, express.static(path.join(__dirname, 'uploads')));

// Logging
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
} else {
    const fs = require('fs');
    const accessLogStream = fs.createWriteStream(path.join(__dirname, 'access.log'), { flags: 'a' });
    app.use(morgan('combined', { stream: accessLogStream }));
}

// Limit request volume
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: process.env.NODE_ENV === 'development' ? 1000 : 100,
    message: 'Too many requests from this IP. Please try again after 15 minutes!',
});
app.use((req, res, next) => {
    if (req.path.startsWith('/api/auth')) {
        return next();
    }
    limiter(req, res, next);
});

// Routes
const customerRoutes = require('./routes/customerRoutes');
const eventTypeRoutes = require('./routes/eventTypeRoutes');
const { router: eventRoutes, publicRouter: eventPublicRoutes } = require('./routes/eventRoutes');
const contractRoutes = require('./routes/contractRoutes');
const userRoutes = require('./routes/userRoutes');
const { router: blogRoutes, publicRouter: blogPublicRoutes } = require('./routes/blogRoutes');
const contactRoutes = require('./routes/contactRoutes');
const settingRoutes = require('./routes/settingRoutes');
const authRoutes = require('./routes/authRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

// Public routes
app.use('/api/events/public', eventPublicRoutes);
app.use('/api/event-types/public', eventTypeRoutes);
app.use('/api/blogs/public', blogPublicRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/bookings', bookingRoutes);

// Routes protected by auth and adminOnly middleware
app.use('/api/customers', auth, adminOnly, customerRoutes);
app.use('/api/event-types', auth, adminOnly, eventTypeRoutes);
app.use('/api/events', auth, adminOnly, eventRoutes);
app.use('/api/contracts', auth, adminOnly, contractRoutes);
app.use('/api/blogs', auth, adminOnly, blogRoutes);
app.use('/api/contacts', auth, adminOnly, contactRoutes);
app.use('/api/settings', auth, adminOnly, settingRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dashboard', auth, adminOnly, dashboardRoutes);

// Basic route for checking the API
app.get('/', (req, res) => {
    res.json({
        message: 'Event Management API',
        version: '1.0.0',
        status: 'running',
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        message: 'A server error occurred!',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
});

// Start the server
startServer();