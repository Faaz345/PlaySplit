// Vercel serverless function for payments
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
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'No token provided' 
      });
    }

    if (!admin) {
      return res.status(503).json({ 
        success: false, 
        message: 'Firebase not initialized' 
      });
    }

    const decodedToken = await admin.auth().verifyIdToken(token);
    await connectToDatabase();
    
    // Find user in database
    const user = await User.findOne({ firebaseUid: decodedToken.uid });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (req.method === 'GET') {
      // Get user's payment history (placeholder)
      const payments = [];
      
      res.status(200).json({
        success: true,
        data: {
          payments,
          summary: {
            totalPaid: 0,
            pendingPayments: 0,
            completedPayments: 0
          }
        }
      });

    } else if (req.method === 'POST') {
      // Create payment (placeholder)
      const { matchId, amount, method } = req.body;
      
      if (!matchId || !amount) {
        return res.status(400).json({
          success: false,
          message: 'Match ID and amount are required'
        });
      }

      // In a real implementation, this would integrate with Razorpay
      res.status(201).json({
        success: true,
        message: 'Payment initiated',
        data: {
          paymentId: 'payment_' + Date.now(),
          status: 'pending',
          amount,
          matchId
        }
      });

    } else {
      res.status(405).json({ 
        success: false, 
        message: 'Method not allowed' 
      });
    }
  } catch (error) {
    console.error('Payments error:', error);
    
    if (error.code === 'auth/id-token-expired') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again.'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Internal server error: ' + error.message
    });
  }
};
