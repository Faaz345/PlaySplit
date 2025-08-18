// Vercel serverless function for individual match
const { initializeFirebase } = require('../../backend/src/config/firebase.js');
const { connectToDatabase } = require('../../backend/src/config/database.js');
const Match = require('../../backend/src/models/Match.js');
const User = require('../../backend/src/models/User.js');

const admin = initializeFirebase();

module.exports = async function handler(req, res) {
  const { id } = req.query;
  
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
      // Get single match by ID with populated user data
      const match = await Match.findOne({ matchId: id })
        .populate('organizer', 'name email')
        .populate('players.user', 'name email');
      
      if (!match) {
        return res.status(404).json({
          success: false,
          message: 'Match not found'
        });
      }
      
      res.status(200).json({
        success: true,
        data: { match }
      });
    }
    else if (req.method === 'PUT') {
      // Update match
      const updateData = req.body;
      const match = await Match.findOneAndUpdate(
        { matchId: id },
        updateData,
        { new: true, runValidators: true }
      );
      
      if (!match) {
        return res.status(404).json({
          success: false,
          message: 'Match not found'
        });
      }
      
      res.status(200).json({
        success: true,
        data: { match }
      });
    }
    else if (req.method === 'POST') {
      // Handle match actions (join, leave, etc.)
      const { action } = req.body;
      const token = req.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      // Verify Firebase token and get user
      const decodedToken = await admin.auth().verifyIdToken(token);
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

      if (action === 'join') {
        // Join match logic
        if (match.status !== 'open' && match.status !== 'upcoming') {
          return res.status(400).json({
            success: false,
            message: 'Match is not open for joining'
          });
        }

        if (match.players && match.players.length >= match.maxPlayers) {
          return res.status(400).json({
            success: false,
            message: 'Match is full'
          });
        }

        const isAlreadyJoined = match.players && match.players.some(player =>
          player.user && player.user.toString() === user._id.toString()
        );

        if (isAlreadyJoined) {
          return res.status(400).json({
            success: false,
            message: 'You are already joined this match'
          });
        }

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
        
        if (match.costPerPlayer > 0) {
          playerData.paymentMethod = 'upi';
        }
        
        match.players.push(playerData);
        await match.save();

        user.stats.matchesPlayed = (user.stats.matchesPlayed || 0) + 1;
        await user.save();

        const updatedMatch = await Match.findOne({ matchId: id })
          .populate('organizer', 'name email')
          .populate('players.user', 'name email');

        res.status(200).json({
          success: true,
          message: 'Successfully joined the match',
          data: { match: updatedMatch }
        });
        
      } else if (action === 'leave') {
        // Leave match logic
        if (match.status === 'completed' || match.status === 'cancelled') {
          return res.status(400).json({
            success: false,
            message: 'Cannot leave a completed or cancelled match'
          });
        }

        const playerIndex = match.players.findIndex(player =>
          player.user && player.user.toString() === user._id.toString()
        );

        if (playerIndex === -1) {
          return res.status(400).json({
            success: false,
            message: 'You are not part of this match'
          });
        }

        match.players.splice(playerIndex, 1);
        await match.save();

        if (user.stats.matchesPlayed > 0) {
          user.stats.matchesPlayed = user.stats.matchesPlayed - 1;
        }
        await user.save();

        const updatedMatch = await Match.findOne({ matchId: id })
          .populate('organizer', 'name email')
          .populate('players.user', 'name email');

        res.status(200).json({
          success: true,
          message: 'Successfully left the match',
          data: { match: updatedMatch }
        });
        
      } else {
        res.status(400).json({
          success: false,
          message: 'Invalid action'
        });
      }
    }
    else if (req.method === 'DELETE') {
      // Delete match
      const match = await Match.findOneAndDelete({ matchId: id });
      
      if (!match) {
        return res.status(404).json({
          success: false,
          message: 'Match not found'
        });
      }
      
      res.status(200).json({
        success: true,
        message: 'Match deleted successfully'
      });
    }
    else {
      res.status(405).json({ success: false, message: 'Method not allowed' });
    }

  } catch (error) {
    console.error('Match API error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
}
