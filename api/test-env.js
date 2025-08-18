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

  let moduleLoadErrors = [];
  
  // Test module loading
  try {
    require('../backend/src/config/firebase.js');
  } catch (error) {
    moduleLoadErrors.push('firebase.js: ' + error.message);
  }
  
  try {
    require('../backend/src/config/database.js');
  } catch (error) {
    moduleLoadErrors.push('database.js: ' + error.message);
  }

  try {
    require('../backend/src/models/User.js');
  } catch (error) {
    moduleLoadErrors.push('User.js: ' + error.message);
  }

  res.status(200).json({
    success: true,
    message: 'System status check',
    data: {
      environment: envStatus,
      moduleLoadErrors: moduleLoadErrors.length > 0 ? moduleLoadErrors : 'All modules loaded successfully'
    }
  });
};
