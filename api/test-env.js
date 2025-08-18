const { initializeFirebase } = require('../backend/src/config/firebase.js');
const { connectToDatabase } = require('../backend/src/config/database.js');

module.exports = async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const envStatus = {
    NODE_ENV: process.env.NODE_ENV || 'not-set',
    MONGODB_URI: process.env.MONGODB_URI ? 'SET' : 'NOT SET',
    FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID || 'NOT SET',
    FIREBASE_PRIVATE_KEY: process.env.FIREBASE_PRIVATE_KEY ? 'SET' : 'NOT SET',
    FIREBASE_CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL || 'NOT SET',
    JWT_SECRET: process.env.JWT_SECRET ? 'SET' : 'NOT SET',
  };

  // Test Firebase initialization
  let firebaseStatus = 'NOT INITIALIZED';
  let firebaseError = null;
  try {
    const admin = initializeFirebase();
    firebaseStatus = admin ? 'INITIALIZED' : 'FAILED';
  } catch (error) {
    firebaseStatus = 'ERROR';
    firebaseError = error.message;
  }

  // Test MongoDB connection
  let mongoStatus = 'NOT CONNECTED';
  let mongoError = null;
  try {
    await connectToDatabase();
    mongoStatus = 'CONNECTED';
  } catch (error) {
    mongoStatus = 'ERROR';
    mongoError = error.message;
  }

  res.status(200).json({
    success: true,
    message: 'System status check',
    data: {
      environment: envStatus,
      firebase: {
        status: firebaseStatus,
        error: firebaseError
      },
      mongodb: {
        status: mongoStatus,
        error: mongoError
      }
    }
  });
};
