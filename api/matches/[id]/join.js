// Vercel serverless function for joining a match
const { initializeFirebase } = require('../../../backend/src/config/firebase.js');
const { connectToDatabase } = require('../../../backend/src/config/database.js');
const Match = require('../../../backend/src/models/Match.js');
const User = require('../../../backend/src/models/User.js');

const admin = initializeFirebase();

module.exports = async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      message: 'Method not allowed'
    });
  }

  try {
    const { id } = req.query; // Match ID from URL
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!admin) {
      return res.status(503).json({
        success: false,
        message: 'Firebase not initialized'
      });
    }

    // Verify Firebase token and get user
    const decodedToken = await admin.auth().verifyIdToken(token);
    await connectToDatabase();
    
    const user = await User.findOne({ firebaseUid: decodedToken.uid });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Find the match
    const match = await Match.findOne({ matchId: id });
    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }

    // Check if match is still open for joining
    if (match.status !== 'open' && match.status !== 'upcoming') {
      return res.status(400).json({
        success: false,
        message: 'Match is not open for joining'
      });
    }

    // Check if match is full
    if (match.players && match.players.length >= match.maxPlayers) {
      return res.status(400).json({
        success: false,
        message: 'Match is full'
      });
    }

    // Check if user is already in the match
    const isAlreadyJoined = match.players && match.players.some(player => 
      player.user && player.user.toString() === user._id.toString()
    );

    if (isAlreadyJoined) {
      return res.status(400).json({
        success: false,
        message: 'You are already joined this match'
      });
    }

    // Add user to match players
    if (!match.players) {
      match.players = [];
    }

    const playerData = {
      user: user._id,
      joinedAt: new Date(),
      paymentStatus: match.costPerPlayer > 0 ? 'pending' : 'paid',
      amountToPay: match.costPerPlayer || 0,
      paidAmount: match.costPerPlayer > 0 ? 0 : match.costPerPlayer || 0
    };
    
    // Only set paymentMethod if payment is required
    if (match.costPerPlayer > 0) {
      playerData.paymentMethod = 'upi'; // Default to UPI for paid matches
    }
    
    match.players.push(playerData);

    await match.save();

    // Update user stats
    user.stats.matchesPlayed = (user.stats.matchesPlayed || 0) + 1;
    await user.save();

    // Populate the match data to return
    const updatedMatch = await Match.findOne({ matchId: id })
      .populate('organizer', 'name email')
      .populate('players.user', 'name email');

    res.status(200).json({
      success: true,
      message: 'Successfully joined the match',
      data: { match: updatedMatch }
    });

  } catch (error) {
    console.error('Join match error:', error);
    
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
