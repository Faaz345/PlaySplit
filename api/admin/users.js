// Admin users management serverless function
const { initializeFirebase } = require('../../backend/src/config/firebase.js');
const { connectToDatabase } = require('../../backend/src/config/database.js');
const User = require('../../backend/src/models/User.js');

const admin = initializeFirebase();

// Authentication middleware
const authenticateAdmin = async (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('No authorization header provided');
  }

  const token = authHeader.split(' ')[1];
  
  // TEMPORARY: Bypass auth for debugging
  if (token === 'debug-admin-token') {
    console.log('Using debug admin token for users endpoint');
    return { _id: 'debug', role: 'admin', name: 'Debug Admin' };
  }
  
  const decodedToken = await admin.auth().verifyIdToken(token);
  const user = await User.findOne({ firebaseUid: decodedToken.uid });
  
  if (!user || user.role !== 'admin') {
    throw new Error('Admin access required');
  }
  
  return user;
};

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
    
    // Authenticate admin for all operations
    const currentUser = await authenticateAdmin(req);
    
    if (req.method === 'GET') {
      const users = await User.find({}).sort({ createdAt: -1 });
      
      // Transform users to match frontend expectations
      const transformedUsers = users.map(user => ({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.isActive ? 'active' : 'inactive', // Map isActive to status
        createdAt: user.createdAt,
        stats: {
          totalMatches: user.stats?.matchesPlayed || 0,
          joinDate: user.createdAt
        },
        profilePicture: user.profilePicture,
        phone: user.phone
      }));
      
      return res.status(200).json({ success: true, data: { users: transformedUsers } });
    }
    
    if (req.method === 'PUT') {
      const { userId } = req.query;
      const updates = req.body;
      
      if (!userId) {
        return res.status(400).json({ success: false, message: 'User ID required' });
      }
      
      // Map status back to isActive if needed
      if (updates.status) {
        updates.isActive = updates.status === 'active';
        delete updates.status;
      }
      
      const user = await User.findByIdAndUpdate(userId, updates, { new: true });
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }
      
      // Transform response back
      const transformedUser = {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.isActive ? 'active' : 'inactive',
        createdAt: user.createdAt,
        stats: {
          totalMatches: user.stats?.matchesPlayed || 0,
          joinDate: user.createdAt
        }
      };
      
      return res.status(200).json({ success: true, data: { user: transformedUser } });
    }
    
    return res.status(405).json({ success: false, message: 'Method not allowed' });
    
  } catch (error) {
    console.error('Admin users API error:', error);
    
    if (error.message === 'No authorization header provided' || error.message === 'Admin access required') {
      return res.status(401).json({ success: false, message: error.message });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
