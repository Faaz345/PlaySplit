// Admin payments endpoint
const { initializeFirebase } = require('../../backend/src/config/firebase.js');
const { connectToDatabase } = require('../../backend/src/config/database.js');
const Match = require('../../backend/src/models/Match.js');

const admin = initializeFirebase();

module.exports = async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await connectToDatabase();
    
    const matches = await Match.find({}).sort({ createdAt: -1 });
    
    const payments = [];
    matches.forEach(match => {
      if (match.players) {
        match.players.forEach(player => {
          if (player.paymentStatus) {
            payments.push({
              _id: `${match._id}_${player.email}`,
              matchId: match.matchId,
              matchTitle: match.title,
              playerName: player.name,
              playerEmail: player.email,
              amount: player.amountToPay || match.costPerPlayer,
              status: player.paymentStatus,
              method: player.paymentMethod || 'upi',
              createdAt: match.createdAt,
              paidAt: player.paidAt
            });
          }
        });
      }
    });
    
    res.status(200).json({
      success: true,
      data: { payments }
    });

  } catch (error) {
    console.error('Admin payments API error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
