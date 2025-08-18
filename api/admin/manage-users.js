// Admin user management endpoint
const { initializeFirebase } = require('../../backend/src/config/firebase.js');
const { connectToDatabase } = require('../../backend/src/config/database.js');
const Match = require('../../backend/src/models/Match.js');

const admin = initializeFirebase();

module.exports = async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'PUT, POST, OPTIONS');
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

    if (req.method === 'PUT') {
      // Update user status or role
      const { userId, action, newStatus, newRole } = req.body;
      
      if (!userId || !action) {
        return res.status(400).json({ success: false, message: 'User ID and action are required' });
      }

      if (action === 'toggle-status') {
        // Toggle user status in Firebase Auth
        try {
          const userRecord = await admin.auth().getUser(userId);
          const newDisabled = !userRecord.disabled;
          
          await admin.auth().updateUser(userId, {
            disabled: newDisabled
          });
          
          res.status(200).json({
            success: true,
            message: `User ${newDisabled ? 'suspended' : 'activated'} successfully`,
            data: { 
              userId,
              status: newDisabled ? 'inactive' : 'active'
            }
          });
        } catch (error) {
          if (error.code === 'auth/user-not-found') {
            return res.status(404).json({ success: false, message: 'User not found' });
          }
          throw error;
        }
        
      } else if (action === 'change-role') {
        // Set custom claims for role
        if (!newRole || !['player', 'admin'].includes(newRole)) {
          return res.status(400).json({ success: false, message: 'Invalid role' });
        }
        
        try {
          await admin.auth().setCustomUserClaims(userId, {
            role: newRole
          });
          
          res.status(200).json({
            success: true,
            message: `User role changed to ${newRole} successfully`,
            data: { 
              userId,
              role: newRole
            }
          });
        } catch (error) {
          if (error.code === 'auth/user-not-found') {
            return res.status(404).json({ success: false, message: 'User not found' });
          }
          throw error;
        }
        
      } else {
        return res.status(400).json({ success: false, message: 'Invalid action' });
      }
      
    } else if (req.method === 'POST') {
      // Remove user from match
      const { matchId, userId, reason } = req.body;
      
      if (!matchId || !userId) {
        return res.status(400).json({ success: false, message: 'Match ID and User ID are required' });
      }
      
      const match = await Match.findOne({ matchId });
      if (!match) {
        return res.status(404).json({ success: false, message: 'Match not found' });
      }
      
      // Remove user from players array
      const originalLength = match.players.length;
      match.players = match.players.filter(player => 
        player.user.toString() !== userId
      );
      
      if (match.players.length === originalLength) {
        return res.status(404).json({ success: false, message: 'User not found in this match' });
      }
      
      await match.save();
      
      res.status(200).json({
        success: true,
        message: 'User removed from match successfully',
        data: { matchId, userId, reason }
      });
      
    } else {
      res.status(405).json({ success: false, message: 'Method not allowed' });
    }

  } catch (error) {
    console.error('Admin user management API error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
