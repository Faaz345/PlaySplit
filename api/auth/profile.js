const { initializeFirebase } = require('../../backend/src/config/firebase.js');
const { connectToDatabase } = require('../../backend/src/config/database.js');
const User = require('../../backend/src/models/User.js');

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
    
    if (req.method === 'GET') {
      // Get profile
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          success: false,
          message: 'No authorization header provided'
        });
      }

      const token = authHeader.split(' ')[1];
      
      if (!admin) {
        return res.status(503).json({ 
          success: false, 
          message: 'Firebase not initialized' 
        });
      }

      // Verify Firebase token
      const decodedToken = await admin.auth().verifyIdToken(token);
      const { uid } = decodedToken;
      
      // Find user in database
      const user = await User.findOne({ firebaseUid: uid });
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found in database'
        });
      }
      
      return res.status(200).json({
        success: true,
        data: {
          user: {
            id: user._id,
            uid: user.firebaseUid,
            email: user.email,
            name: user.name,
            phone: user.phone,
            profilePicture: user.profilePicture,
            role: user.role,
            isActive: user.isActive,
            preferences: user.preferences,
            stats: user.stats
          }
        }
      });
    } 
    else if (req.method === 'PUT') {
      // Update profile
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          success: false,
          message: 'No authorization header provided'
        });
      }

      const token = authHeader.split(' ')[1];
      const decodedToken = await admin.auth().verifyIdToken(token);
      const user = await User.findOne({ firebaseUid: decodedToken.uid });
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      const updates = req.body;
      const updatedUser = await User.findByIdAndUpdate(user._id, updates, { new: true });
      
      return res.status(200).json({
        success: true,
        data: { user: updatedUser },
        message: 'Profile updated successfully'
      });
    }
    else {
      return res.status(405).json({ 
        success: false, 
        message: 'Method not allowed' 
      });
    }
    
  } catch (error) {
    console.error('Profile handler error:', error);
    
    if (error.code === 'auth/id-token-expired') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again.'
      });
    }
    
    if (error.code === 'auth/argument-error') {
      return res.status(400).json({
        success: false,
        message: 'Invalid token format.'
      });
    }
    
    return res.status(500).json({
      success: false,
      message: 'Internal server error: ' + error.message
    });
  }
};
