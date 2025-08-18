// Admin matches management endpoint
const { initializeFirebase } = require('../../backend/src/config/firebase.js');
const { connectToDatabase } = require('../../backend/src/config/database.js');
const Match = require('../../backend/src/models/Match.js');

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
    await connectToDatabase();
    
    // Verify admin authentication (simplified for now)
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (req.method === 'DELETE') {
      // Delete match
      const { matchId } = req.query;
      
      if (!matchId) {
        return res.status(400).json({ success: false, message: 'Match ID is required' });
      }

      const match = await Match.findOne({ matchId });
      if (!match) {
        return res.status(404).json({ success: false, message: 'Match not found' });
      }

      // Delete the match
      await Match.deleteOne({ matchId });
      
      res.status(200).json({
        success: true,
        message: 'Match deleted successfully'
      });
      
    } else if (req.method === 'PUT') {
      // Update match (for status changes, etc.)
      const { matchId } = req.query;
      const updates = req.body;
      
      if (!matchId) {
        return res.status(400).json({ success: false, message: 'Match ID is required' });
      }

      const match = await Match.findOneAndUpdate(
        { matchId }, 
        updates, 
        { new: true }
      ).populate('organizer', 'name email');
      
      if (!match) {
        return res.status(404).json({ success: false, message: 'Match not found' });
      }
      
      res.status(200).json({
        success: true,
        data: { match },
        message: 'Match updated successfully'
      });
      
    } else if (req.method === 'POST') {
      // Handle admin actions like force complete
      const { action, matchId } = req.body;
      
      if (action === 'force-complete') {
        const match = await Match.findOne({ matchId });
        if (!match) {
          return res.status(404).json({ success: false, message: 'Match not found' });
        }

        // Force complete the match
        match.status = 'completed';
        match.completedAt = new Date();
        
        // Update all players' payment status if collectPayments is true
        if (req.body.collectPayments) {
          match.players.forEach(player => {
            if (player.paymentStatus !== 'paid') {
              player.paymentStatus = 'paid';
              player.paidAt = new Date();
            }
          });
        }
        
        await match.save();
        
        res.status(200).json({
          success: true,
          data: { match },
          message: 'Match force completed successfully'
        });
      } else {
        return res.status(400).json({ success: false, message: 'Invalid action' });
      }
      
    } else {
      res.status(405).json({ success: false, message: 'Method not allowed' });
    }

  } catch (error) {
    console.error('Admin matches API error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
