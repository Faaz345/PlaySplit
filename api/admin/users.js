// Admin users endpoint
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
    
    if (req.method === 'GET') {
      // Get all users from matches data
      const matches = await Match.find({}).populate('organizer', 'name email');
      
      // Extract unique users from matches
      const userMap = new Map();
      
      matches.forEach(match => {
        // Add match organizer
        if (match.organizer) {
          const userId = match.organizer._id.toString();
          if (!userMap.has(userId)) {
            userMap.set(userId, {
              _id: match.organizer._id,
              name: match.organizer.name,
              email: match.organizer.email,
              role: 'player',
              status: 'active',
              createdAt: match.createdAt
            });
          }
        }
        
        // Add players
        if (match.players) {
          match.players.forEach(player => {
            if (player.name && player.email) {
              const userId = player.email;
              if (!userMap.has(userId)) {
                userMap.set(userId, {
                  _id: userId,
                  name: player.name,
                  email: player.email,
                  role: 'player',
                  status: 'active',
                  createdAt: match.createdAt
                });
              }
            }
          });
        }
      });
      
      const users = Array.from(userMap.values());

      res.status(200).json({
        success: true,
        data: {
          users,
          statistics: {
            total: users.length,
            active: users.filter(u => u.status === 'active').length,
            admins: users.filter(u => u.role === 'admin').length,
            newThisMonth: 0
          }
        }
      });
      
    } else {
      res.status(405).json({ success: false, message: 'Method not allowed' });
    }

  } catch (error) {
    console.error('Admin users API error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
