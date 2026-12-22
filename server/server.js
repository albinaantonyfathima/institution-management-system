
import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import cors from 'cors';

import departmentRouter from './Router/departmentRouter.js';
import parentRouter from './Router/parentRouter.js';
import staffRouter from './Router/staffRouter.js';
import studentRouter from './Router/studentRouter.js';
import authRouter from './Router/authRouter.js';
import resumeRouter from './Router/resumeRouter.js';

dotenv.config();

const app = express();

const PORT = process.env.PORT || 3000;
const mongoUri = process.env.MONGODB_URL || process.env.MONGO_URI;

const allowedOrigins = [
    'http://localhost:5173',
    process.env.CLIENT_URL
].filter(Boolean);

// Middleware
/*
app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));
*/
app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// Routers
app.use('/department', departmentRouter);
app.use('/parent', parentRouter);
app.use('/staff', staffRouter);
app.use('/student', studentRouter);

app.use('/api/auth', authRouter);
app.use('/api/department', departmentRouter);
app.use('/api/parent', parentRouter);
app.use('/api/staff', staffRouter);
app.use('/api/student', studentRouter);
app.use('/api/resume', resumeRouter);

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        database: mongoose.connection.readyState === 1
            ? 'connected'
            : 'disconnected'
    });
});

// Connect MongoDB and start server
const startServer = async () => {
    if (!mongoUri) {
        console.error('MongoDB URL is missing');
        process.exit(1);
    }

    try {
        await mongoose.connect(mongoUri);

        console.log('MongoDB connected successfully');

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (err) {
        console.error('MongoDB connection error:', err.message);
        process.exit(1);
    }
};

startServer();
