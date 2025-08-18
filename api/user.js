// Consolidated user handler
const { initializeFirebase } = require('../backend/src/config/firebase.js');
const { connectToDatabase } = require('../backend/src/config/database.js');
const User = require('../backend/src/models/User.js');
const Match = require('../backend/src/models/Match.js');

const admin = initializeFirebase();

async function authenticate(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('No authorization header provided');
  }

  const token = authHeader.split(' ')[1];
  const decodedToken = await admin.auth().verifyIdToken(token);
  const user = await User.findOne({ firebaseUid: decodedToken.uid });
  
  if (!user) {
    throw new Error('User not found');
  }
  
  return user;
}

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
    
    const { url } = req;
    const path = url.split('?')[0].replace('/api/user', '');
    
    const user = await authenticate(req);
    
    if (path.startsWith('/stats')) {
      if (req.method === 'GET') {
        return res.status(200).json({
          success: true,
          data: {
            stats: user.stats || {
              matchesPlayed: 0,
              matchesOrganized: 0,
              totalPaid: 0,
              averageRating: 0
            }
          }
        });
      }
    }
    
    else if (path.startsWith('/matches')) {
      if (req.method === 'GET') {
        const matches = await Match.find({
          $or: [
            { organizer: user._id },
            { 'players.user': user._id }
          ]
        })
        .populate('organizer', 'name profilePicture')
        .sort({ dateTime: -1 });
        
        return res.status(200).json({
          success: true,
          data: { matches }
        });
      }
    }
    
    else if (path.startsWith('/profile')) {
      if (req.method === 'GET') {
        return res.status(200).json({
          success: true,
          data: { user }
        });
      }
      
      if (req.method === 'PUT') {
        const updates = req.body;
        const updatedUser = await User.findByIdAndUpdate(user._id, updates, { new: true });
        return res.status(200).json({
          success: true,
          data: { user: updatedUser }
        });
      }
    }
    
    return res.status(404).json({ success: false, message: 'User endpoint not found' });
    
  } catch (error) {
    console.error('User API error:', error);
    
    if (error.message === 'No authorization header provided' || error.message === 'User not found') {
      return res.status(401).json({ success: false, message: error.message });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
