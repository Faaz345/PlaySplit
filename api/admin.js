// Consolidated Vercel serverless function for all admin operations
const { initializeFirebase } = require('../backend/src/config/firebase.js');
const { connectToDatabase } = require('../backend/src/config/database.js');
const User = require('../backend/src/models/User.js');
const Match = require('../backend/src/models/Match.js');

const admin = initializeFirebase();

// Authentication middleware
const authenticateAdmin = async (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('No authorization header provided');
  }

  const token = authHeader.split(' ')[1];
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
    
    // Parse URL to determine endpoint
    const { url } = req;
    const path = url.split('?')[0].replace('/api/admin', '');
    
    // Authenticate admin for all operations
    const currentUser = await authenticateAdmin(req);
    
    // Route to appropriate handler based on path
    if (path.startsWith('/users')) {
      return await handleUsers(req, res, path);
    } else if (path.startsWith('/matches')) {
      return await handleMatches(req, res, path);
    } else if (path.startsWith('/payments')) {
      return await handlePayments(req, res, path);
    } else if (path.startsWith('/analytics')) {
      return await handleAnalytics(req, res, path);
    } else {
      return res.status(404).json({ success: false, message: 'Admin endpoint not found' });
    }
    
  } catch (error) {
    console.error('Admin API error:', error);
    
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

// Users management
async function handleUsers(req, res, path) {
  if (req.method === 'GET') {
    const users = await User.find({}).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: { users } });
  }
  
  if (req.method === 'PUT' && path.match(/\/users\/[a-fA-F0-9]{24}$/)) {
    const userId = path.split('/').pop();
    const updates = req.body;
    
    const user = await User.findByIdAndUpdate(userId, updates, { new: true });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    return res.status(200).json({ success: true, data: { user } });
  }
  
  return res.status(405).json({ success: false, message: 'Method not allowed' });
}

// Matches management  
async function handleMatches(req, res, path) {
  if (req.method === 'GET') {
    const matches = await Match.find({})
      .populate('organizer', 'name email')
      .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: { matches } });
  }
  
  if (req.method === 'DELETE' && path.match(/\/matches\/[a-fA-F0-9]{24}$/)) {
    const matchId = path.split('/').pop();
    await Match.findByIdAndDelete(matchId);
    return res.status(200).json({ success: true, message: 'Match deleted successfully' });
  }
  
  return res.status(405).json({ success: false, message: 'Method not allowed' });
}

// Payments management
async function handlePayments(req, res, path) {
  if (req.method === 'GET') {
    // Return basic payment stats for now
    const totalUsers = await User.countDocuments();
    const totalMatches = await Match.countDocuments();
    
    return res.status(200).json({ 
      success: true, 
      data: { 
        totalUsers,
        totalMatches,
        totalRevenue: 0 // Placeholder
      }
    });
  }
  
  return res.status(405).json({ success: false, message: 'Method not allowed' });
}

// Analytics
async function handleAnalytics(req, res, path) {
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
}
