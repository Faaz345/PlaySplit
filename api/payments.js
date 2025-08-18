// Basic payments handler
const { initializeFirebase } = require('../backend/src/config/firebase.js');
const { connectToDatabase } = require('../backend/src/config/database.js');

const admin = initializeFirebase();

module.exports = async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  try {
    await connectToDatabase();
    
    // For now just return basic success
    res.status(200).json({
      success: true,
      message: 'Payments endpoint working'
    });
    
  } catch (error) {
    console.error('Payments API error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
