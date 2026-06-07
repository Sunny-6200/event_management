const mongoose = require('mongoose');

// Connect to MongoDB
const connectDB = async () => {
    try {
        // Check the MONGO_URI environment variable
        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI is not defined in the .env file');
        }

        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI, {
            // useNewUrlParser and useUnifiedTopology are no longer needed
            // Add new options if needed
            serverSelectionTimeoutMS: 5000, // Server selection timeout (5 seconds)
            connectTimeoutMS: 10000, // Connection timeout (10 seconds)
        });

        console.log('MongoDB connected successfully');
    } catch (error) {
        console.error('MongoDB connection error:', error.message);
        // Retry the connection after 5 seconds if it fails
        setTimeout(connectDB, 5000);
        throw error; // Throw the error so the caller can handle it
    }
};

// Handle disconnect events
mongoose.connection.on('disconnected', () => {
    console.log('MongoDB disconnected! Attempting to reconnect...');
    connectDB();
});

// Handle error events
mongoose.connection.on('error', (error) => {
    console.error('MongoDB error:', error.message);
});

module.exports = connectDB;