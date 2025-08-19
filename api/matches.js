// Consolidated Vercel serverless function for all match operations
const { initializeFirebase } = require('../backend/src/config/firebase.js');
const { connectToDatabase } = require('../backend/src/config/database.js');
const Match = require('../backend/src/models/Match.js');
const User = require('../backend/src/models/User.js');

const admin = initializeFirebase();

// Authentication middleware
const authenticate = async (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('No authorization header provided');
  }

  const token = authHeader.split(' ')[1];
  const decodedToken = await admin.auth().verifyIdToken(token);
  const user = await User.findOne({ firebaseUid: decodedToken.uid });
  
  if (!user) {
    throw new Error('User not found');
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
    
    console.log('Main matches.js - URL:', req.url);
    console.log('Main matches.js - Method:', req.method);
    
    // This file only handles /api/matches (list and create)
    if (req.method === 'GET') {
      return await listMatches(req, res);
    } else if (req.method === 'POST') {
      return await createMatch(req, res);
    }
    
    return res.status(405).json({ success: false, message: 'Method not allowed' });
    
  } catch (error) {
    console.error('Main matches.js error:', error);
    
    if (error.message === 'No authorization header provided' || error.message === 'User not found') {
      return res.status(401).json({ success: false, message: error.message });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// List matches
async function listMatches(req, res) {
  try {
    console.log('Listing matches...');
    
    // Get all matches (not just future ones) to show in development
    const matches = await Match.find({
      status: { $in: ['open', 'started', 'completed'] } // Include completed for testing
    })
    .populate('organizer', 'name profilePicture email')
    .sort({ createdAt: -1 }) // Sort by creation time, newest first
    .limit(50); // Limit for performance

    console.log('Found matches:', matches.length);
    
    res.status(200).json({
      success: true,
      data: { matches },
      count: matches.length
    });
  } catch (error) {
    console.error('List matches error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch matches: ' + error.message
    });
  }
}

// Create match
async function createMatch(req, res) {
  try {
    const user = await authenticate(req);
    const matchData = { ...req.body, organizer: user._id };
    
    console.log('Creating match with data:', matchData);
    console.log('User creating match:', user._id);
    
    // Generate unique match ID - use simple method to avoid UUID issues
    matchData.matchId = Math.random().toString(36).substring(2, 10).toUpperCase();
    console.log('Generated matchId:', matchData.matchId);
    
    // Set defaults and ensure all required fields
    if (matchData.isQuickMatch) {
      // Quick match defaults
      matchData.title = matchData.title || `Quick Match ${matchData.matchId}`;
      matchData.status = 'started';
      matchData.dateTime = new Date();
      matchData.venue = { 
        name: 'TBD', 
        address: 'To be determined' 
      };
      matchData.duration = 90;
      matchData.maxPlayers = 100;
      matchData.costPerPlayer = 0;
      matchData.totalCost = 0;
      matchData.turfType = 'full';
    } else {
      // Regular match validation and defaults
      if (!matchData.title) {
        return res.status(400).json({
          success: false,
          message: 'Match title is required'
        });
      }
      
      if (!matchData.venue || !matchData.venue.name) {
        return res.status(400).json({
          success: false,
          message: 'Venue name is required'
        });
      }
      
      if (!matchData.venue.address) {
        return res.status(400).json({
          success: false,
          message: 'Venue address is required'
        });
      }
      
      if (!matchData.dateTime) {
        return res.status(400).json({
          success: false,
          message: 'Match date and time is required'
        });
      }
      
      // Set defaults for regular matches
      matchData.status = matchData.status || 'open';
      matchData.duration = matchData.duration || 90;
      matchData.turfType = matchData.turfType || 'full';
      matchData.maxPlayers = matchData.maxPlayers || 14;
      matchData.costPerPlayer = matchData.costPerPlayer || 0;
      matchData.totalCost = matchData.totalCost || 0;
    }

    // Common defaults
    matchData.players = [];
    matchData.description = matchData.description || '';
    matchData.paymentSettings = {
      allowCashPayment: true,
      allowOnlinePayment: true,
      paymentDeadline: null,
      lateJoinAllowed: true,
      refundPolicy: 'no-refund'
    };
    matchData.gameSettings = {
      teamFormation: '5v5',
      matchType: 'casual',
      rules: []
    };
    
    console.log('Final match data before save:', JSON.stringify(matchData, null, 2));
    
    const newMatch = new Match(matchData);
    await newMatch.save();
    
    console.log('Match saved successfully with:', {
      _id: newMatch._id,
      matchId: newMatch.matchId,
      title: newMatch.title
    });
    
    // Verify the match was saved correctly by trying to find it immediately
    const verifyMatch = await Match.findOne({ matchId: newMatch.matchId });
    console.log('Verification - Match found after save:', verifyMatch ? 'Yes' : 'No');
    if (verifyMatch) {
      console.log('Verification - Found match details:', {
        _id: verifyMatch._id,
        matchId: verifyMatch.matchId,
        title: verifyMatch.title
      });
    }

    res.status(201).json({
      success: true,
      message: matchData.isQuickMatch ? 'Quick match created successfully!' : 'Match created successfully!',
      data: { match: newMatch }
    });
  } catch (error) {
    console.error('Create match error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed: ' + validationErrors.join(', ')
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to create match: ' + error.message
    });
  }
}
