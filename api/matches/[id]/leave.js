// Vercel serverless function for leaving a match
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

    // Check if match allows leaving (not completed or cancelled)
    if (match.status === 'completed' || match.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot leave a completed or cancelled match'
      });
    }

    // Check if user is in the match
    const playerIndex = match.players.findIndex(player => 
      player.user && player.user.toString() === user._id.toString()
    );

    if (playerIndex === -1) {
      return res.status(400).json({
        success: false,
        message: 'You are not part of this match'
      });
    }

    // Remove user from match players
    match.players.splice(playerIndex, 1);
    await match.save();

    // Update user stats (decrease matches played)
    if (user.stats.matchesPlayed > 0) {
      user.stats.matchesPlayed = user.stats.matchesPlayed - 1;
    }
    await user.save();

    // Populate the match data to return
    const updatedMatch = await Match.findOne({ matchId: id })
      .populate('organizer', 'name email')
      .populate('players.user', 'name email');

    res.status(200).json({
      success: true,
      message: 'Successfully left the match',
      data: { match: updatedMatch }
    });

  } catch (error) {
    console.error('Leave match error:', error);
    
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
