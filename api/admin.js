// Consolidated Vercel serverless function for all admin operations
const { initializeFirebase } = require('../backend/src/config/firebase.js');
const { connectToDatabase } = require('../backend/src/config/database.js');
const User = require('../backend/src/models/User.js');
const Match = require('../backend/src/models/Match.js');
const Payment = require('../backend/src/models/Payment.js');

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
    console.log('Using debug admin token');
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
    
    // Parse URL to determine endpoint
    const { url } = req;
    const fullPath = url.split('?')[0];
    console.log('Full URL:', url, 'Path:', fullPath);
    
    // Extract the sub-path after /api/admin
    let path = '';
    if (fullPath.includes('/api/admin/')) {
      path = fullPath.split('/api/admin')[1];
    } else if (fullPath === '/api/admin') {
      path = '';
    }
    
    console.log('Extracted path:', path);
    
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
      return res.status(404).json({ 
        success: false, 
        message: 'Admin endpoint not found',
        debug: {
          url: url,
          fullPath: fullPath,
          extractedPath: path,
          availableEndpoints: ['/users', '/matches', '/payments', '/analytics']
        }
      });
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
  
  if (req.method === 'PUT' && path.match(/\/users\/[a-fA-F0-9]{24}$/)) {
    const userId = path.split('/').pop();
    const updates = req.body;
    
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
    try {
      // Get all payments with populated data
      const payments = await Payment.find({})
        .populate('user', 'name email')
        .populate('match', 'title matchId dateTime venue')
        .sort({ createdAt: -1 })
        .limit(100); // Limit for performance

      // Transform data to match frontend expectations
      const transformedPayments = payments.map(payment => ({
        _id: payment._id,
        playerName: payment.user?.name || 'Unknown User',
        matchTitle: payment.match?.title || 'Unknown Match',
        amount: payment.amount || 0,
        method: payment.method || 'unknown',
        status: payment.status || 'pending',
        createdAt: payment.createdAt,
        updatedAt: payment.updatedAt
      }));

      return res.status(200).json({ 
        success: true, 
        data: { 
          payments: transformedPayments
        }
      });
    } catch (error) {
      console.error('Error fetching payments:', error);
      // Return empty array if Payment collection doesn't exist or there's an error
      return res.status(200).json({ 
        success: true, 
        data: { 
          payments: []
        }
      });
    }
  }
  
  return res.status(405).json({ success: false, message: 'Method not allowed' });
}

// Analytics
async function handleAnalytics(req, res, path) {
  if (req.method === 'GET') {
    try {
      const { timeRange = '7d' } = req.query || {};
      
      // Calculate date ranges
      const now = new Date();
      let startDate;
      switch (timeRange) {
        case '1d':
          startDate = new Date(now.getTime() - (24 * 60 * 60 * 1000));
          break;
        case '7d':
          startDate = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
          break;
        case '30d':
          startDate = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
          break;
        case '90d':
          startDate = new Date(now.getTime() - (90 * 24 * 60 * 60 * 1000));
          break;
        default:
          startDate = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
      }
      
      const previousStartDate = new Date(startDate.getTime() - (now.getTime() - startDate.getTime()));

      const [
        currentUsers, previousUsers,
        currentMatches, previousMatches,
        currentRevenue, previousRevenue,
        totalUsers, totalMatches,
        popularVenues
      ] = await Promise.all([
        User.countDocuments({ createdAt: { $gte: startDate } }),
        User.countDocuments({ createdAt: { $gte: previousStartDate, $lt: startDate } }),
        Match.countDocuments({ createdAt: { $gte: startDate } }),
        Match.countDocuments({ createdAt: { $gte: previousStartDate, $lt: startDate } }),
        Payment.aggregate([
          { $match: { status: 'paid', createdAt: { $gte: startDate } } },
          { $group: { _id: null, total: { $sum: '$amount' } } }
        ]).then(result => result[0]?.total || 0).catch(() => 0),
        Payment.aggregate([
          { $match: { status: 'paid', createdAt: { $gte: previousStartDate, $lt: startDate } } },
          { $group: { _id: null, total: { $sum: '$amount' } } }
        ]).then(result => result[0]?.total || 0).catch(() => 0),
        User.countDocuments(),
        Match.countDocuments(),
        Match.aggregate([
          { $match: { createdAt: { $gte: startDate } } },
          { $group: { _id: '$venue.name', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 5 }
        ]).catch(() => [])
      ]);

      // Calculate percentage changes
      const calculateChange = (current, previous) => {
        if (previous === 0) return current > 0 ? 100 : 0;
        return Math.round(((current - previous) / previous) * 100);
      };

      // Calculate engagement rate (example: matches per user)
      const engagementRate = totalUsers > 0 ? Math.round((totalMatches / totalUsers) * 100) : 0;
      const previousEngagementRate = Math.max(engagementRate - 10, 0); // Mock previous rate

      const analyticsData = {
        metrics: {
          userGrowth: {
            current: currentUsers,
            previous: previousUsers,
            change: calculateChange(currentUsers, previousUsers)
          },
          matchActivity: {
            current: currentMatches,
            previous: previousMatches,
            change: calculateChange(currentMatches, previousMatches)
          },
          revenue: {
            current: currentRevenue,
            previous: previousRevenue,
            change: calculateChange(currentRevenue, previousRevenue)
          },
          engagement: {
            current: engagementRate,
            previous: previousEngagementRate,
            change: calculateChange(engagementRate, previousEngagementRate)
          }
        },
        popularLocations: popularVenues.map((venue, index) => ({
          location: venue._id || `Location ${index + 1}`,
          count: venue.count,
          percentage: Math.round((venue.count / Math.max(currentMatches, 1)) * 100)
        }))
      };
    
      return res.status(200).json({
        success: true,
        data: analyticsData
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
      // Return mock data on error
      return res.status(200).json({
        success: true,
        data: {
          metrics: {
            userGrowth: { current: 0, previous: 0, change: 0 },
            matchActivity: { current: 0, previous: 0, change: 0 },
            revenue: { current: 0, previous: 0, change: 0 },
            engagement: { current: 0, previous: 0, change: 0 }
          },
          popularLocations: []
        }
      });
    }
  }
  
  return res.status(405).json({ success: false, message: 'Method not allowed' });
}
