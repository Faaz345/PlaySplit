// Vercel serverless function for matches
const { initializeFirebase } = require('../../backend/src/config/firebase.js');
const { connectToDatabase } = require('../../backend/src/config/database.js');
const Match = require('../../backend/src/models/Match.js');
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
    await connectToDatabase();

    if (req.method === 'GET') {
      // Get all matches
      const matches = await Match.find({}).sort({ createdAt: -1 });
      
      res.status(200).json({
        success: true,
        data: { matches }
      });
    } 
    else if (req.method === 'POST') {
      // Check authentication for creating matches
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          success: false,
          message: 'No authorization header provided'
        });
      }

      const token = authHeader.split(' ')[1];
      
      // Verify Firebase token
      const decodedToken = await admin.auth().verifyIdToken(token);
      const { uid } = decodedToken;
      
      // Find user in database
      const user = await User.findOne({ firebaseUid: uid });
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      // Create new match
      const matchData = { ...req.body, organizer: user._id };
      
      // Generate unique match ID
      matchData.matchId = Math.random().toString(36).substr(2, 8).toUpperCase();
      
      // Set defaults for quick matches
      if (matchData.isQuickMatch) {
        matchData.status = 'started';
        matchData.dateTime = matchData.dateTime || new Date();
        matchData.venue = matchData.venue || { name: 'TBD', address: 'To be determined' };
        matchData.duration = matchData.duration || 90;
        matchData.maxPlayers = matchData.maxPlayers || 100;
        matchData.costPerPlayer = matchData.costPerPlayer || 0;
      }

      const newMatch = new Match(matchData);
      await newMatch.save();

      res.status(201).json({
        success: true,
        data: { match: newMatch }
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
