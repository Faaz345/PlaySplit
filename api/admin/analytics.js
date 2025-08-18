// Direct admin/analytics handler
const { initializeFirebase } = require('../../backend/src/config/firebase.js');
const { connectToDatabase } = require('../../backend/src/config/database.js');
const User = require('../../backend/src/models/User.js');
const Match = require('../../backend/src/models/Match.js');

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
    
    // Check authentication
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No authorization header provided'
      });
    }

    const token = authHeader.split(' ')[1];
    const decodedToken = await admin.auth().verifyIdToken(token);
    const currentUser = await User.findOne({ firebaseUid: decodedToken.uid });
    
    if (!currentUser || currentUser.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'Admin access required'
      });
    }
    
    if (req.method === 'GET') {
      const totalUsers = await User.countDocuments();
      const totalMatches = await Match.countDocuments();
      const activeMatches = await Match.countDocuments({ status: { $in: ['open', 'started'] } });
      
      return res.status(200).json({
        success: true,
        data: {
          totalUsers,
          totalMatches,
          activeMatches,
          completedMatches: totalMatches - activeMatches
        }
      });
    }
    
    return res.status(405).json({ success: false, message: 'Method not allowed' });
    
  } catch (error) {
    console.error('Admin analytics API error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
