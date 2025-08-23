const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Import routes
const authRoutes = require('../src/routes/auth');
const matchRoutes = require('../src/routes/matches');
const paymentRoutes = require('../src/routes/payments');
const userRoutes = require('../src/routes/users');
const adminRoutes = require('../src/routes/admin');

// Import middleware
const { errorHandler } = require('../src/middleware/errorHandler');
const { authenticateToken } = require('../src/middleware/auth');

const app = express();

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));
app.use(compression());
app.use(limiter);

// CORS configuration
app.use(cors({
  origin: [
    'https://playsplit.vercel.app',
    'https://playsplit-frontend.vercel.app', 
    'http://localhost:3000',
    process.env.FRONTEND_URL
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Special middleware for Razorpay webhook (needs raw body)
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));
app.use('/payments/webhook', express.raw({ type: 'application/json' }));

// Body parsing middleware for other routes
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// MongoDB connection with connection pooling for serverless
let cachedConnection = null;
const connectToDatabase = async () => {
  if (cachedConnection) {
    return cachedConnection;
  }

  try {
    const connection = await mongoose.connect(process.env.MONGODB_URI, {
      // Remove deprecated options for Vercel serverless compatibility
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    
    cachedConnection = connection;
    console.log('✅ Connected to MongoDB Atlas');
    return connection;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    throw error;
  }
};

// Connect to database before handling requests (skip for health/debug endpoints)
app.use(async (req, res, next) => {
  // Skip database connection for health and debug endpoints
  const skipDbPaths = ['/health', '/api/health', '/api/debug', '/', '/api'];
  if (skipDbPaths.includes(req.path)) {
    return next();
  }
  
  try {
    await connectToDatabase();
    next();
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Database connection failed',
      error: error.message 
    });
  }
});

// Apply the authentication middleware to protected routes
const protectedRoutes = ['/api/matches', '/api/users', '/api/admin', '/api/payments'];
app.use(protectedRoutes, (req, res, next) => {
  // Skip auth for certain endpoints
  const skipAuthPaths = [
    '/api/matches',  // Allow GET requests to view matches
    '/api/payments/webhook'
  ];
  
  const isGetMatchesRequest = req.method === 'GET' && req.path === '/api/matches';
  const isWebhook = req.path.includes('/webhook');
  
  if (isGetMatchesRequest || isWebhook || skipAuthPaths.some(path => req.path.startsWith(path))) {
    return next();
  }
  
  return authenticateToken(req, res, next);
});

// Health check endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'PlaySplit API is running on Vercel',
    timestamp: new Date().toISOString(),
    version: '3.0'
  });
});

app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'PlaySplit API is running on Vercel',
    timestamp: new Date().toISOString(),
    version: '3.0',
    endpoints: {
      auth: '/api/auth',
      matches: '/api/matches', 
      payments: '/api/payments',
      users: '/api/users',
      admin: '/api/admin'
    }
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'PlaySplit API is running',
    timestamp: new Date().toISOString(),
    version: '3.0'
  });
});

// API Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'PlaySplit API is running',
    timestamp: new Date().toISOString(),
    version: '3.0',
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Debug endpoint
app.get('/api/debug', (req, res) => {
  res.json({
    status: 'Debug endpoint working',
    env: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
    origin: req.headers.origin,
    userAgent: req.headers['user-agent'],
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    mongodbState: mongoose.connection.readyState
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);

// Additional routes without /api prefix for compatibility
app.use('/auth', authRoutes);
app.use('/matches', matchRoutes);
app.use('/payments', paymentRoutes);
app.use('/users', userRoutes);
app.use('/admin', adminRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl,
    availableRoutes: [
      '/api/auth',
      '/api/matches', 
      '/api/payments',
      '/api/users',
      '/api/admin'
    ]
  });
});

// Error handling middleware
app.use(errorHandler);

// Export the Express API for Vercel
module.exports = app;
