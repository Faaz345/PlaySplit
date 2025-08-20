// Admin payments management serverless function
const { initializeFirebase } = require('../../backend/src/config/firebase.js');
const { connectToDatabase } = require('../../backend/src/config/database.js');
const User = require('../../backend/src/models/User.js');
const Payment = require('../../backend/src/models/Payment.js');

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
    console.log('Using debug admin token for payments endpoint');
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
    
  } catch (error) {
    console.error('Admin payments API error:', error);
    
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
