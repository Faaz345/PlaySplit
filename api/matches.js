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
    
    // Parse URL to determine endpoint
    const { url } = req;
    console.log('Full URL:', url);
    const pathParts = url.split('?')[0].replace('/api/matches', '').split('/').filter(Boolean);
    console.log('Path parts:', pathParts);
    
    // Route based on URL pattern
    if (pathParts.length === 0) {
      // /api/matches - list or create matches
      if (req.method === 'GET') {
        return await listMatches(req, res);
      } else if (req.method === 'POST') {
        return await createMatch(req, res);
      }
    } else if (pathParts.length === 1) {
      // /api/matches/:id - get, update, delete specific match
      const matchId = pathParts[0];
      console.log('Extracted matchId from URL:', matchId);
      if (req.method === 'GET') {
        return await getMatch(req, res, matchId);
      } else if (req.method === 'PUT') {
        return await updateMatch(req, res, matchId);
      } else if (req.method === 'DELETE') {
        return await deleteMatch(req, res, matchId);
      }
    } else if (pathParts.length === 2) {
      // /api/matches/:id/action - join, leave, etc.
      const matchId = pathParts[0];
      const action = pathParts[1];
      console.log('Extracted matchId for action:', matchId, 'Action:', action);
      
      if (action === 'join' && req.method === 'POST') {
        return await joinMatch(req, res, matchId);
      } else if (action === 'leave' && req.method === 'POST') {
        return await leaveMatch(req, res, matchId);
      }
    }
    
    return res.status(404).json({ success: false, message: 'Match endpoint not found' });
    
  } catch (error) {
    console.error('Match API error:', error);
    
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

// Get specific match
async function getMatch(req, res, matchId) {
  try {
    console.log('Looking for match with ID:', matchId);
    
    // First try to find by matchId
    let match = await Match.findOne({ matchId })
      .populate('organizer', 'name email profilePicture')
      .populate('players.user', 'name email profilePicture');
    
    console.log('Match found by matchId:', match ? 'Yes' : 'No');
    
    // If not found by matchId, try by _id (in case frontend is passing MongoDB _id)
    if (!match && matchId.length === 24) {
      console.log('Trying to find by _id:', matchId);
      match = await Match.findById(matchId)
        .populate('organizer', 'name email profilePicture')
        .populate('players.user', 'name email profilePicture');
      console.log('Match found by _id:', match ? 'Yes' : 'No');
    }
    
    // If still not found, let's check what matches exist
    if (!match) {
      console.log('No match found, checking recent matches...');
      const recentMatches = await Match.find({}).limit(5).select('matchId _id title');
      console.log('Recent matches:', recentMatches);
      
      return res.status(404).json({
        success: false,
        message: 'Match not found',
        debug: {
          searchedId: matchId,
          recentMatches: recentMatches.map(m => ({ id: m._id, matchId: m.matchId, title: m.title }))
        }
      });
    }
    
    console.log('Match found successfully:', match.matchId);

    res.status(200).json({
      success: true,
      data: { match }
    });
  } catch (error) {
    console.error('Get match error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message
    });
  }
}

// Update match
async function updateMatch(req, res, matchId) {
  const user = await authenticate(req);
  const match = await Match.findOne({ matchId });
  
  if (!match) {
    return res.status(404).json({
      success: false,
      message: 'Match not found'
    });
  }
  
  // Check if user is organizer or admin
  if (match.organizer.toString() !== user._id.toString() && user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Only organizers can update matches'
    });
  }
  
  const updatedMatch = await Match.findOneAndUpdate(
    { matchId },
    req.body,
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    message: 'Match updated successfully',
    data: { match: updatedMatch }
  });
}

// Delete match
async function deleteMatch(req, res, matchId) {
  const user = await authenticate(req);
  const match = await Match.findOne({ matchId });
  
  if (!match) {
    return res.status(404).json({
      success: false,
      message: 'Match not found'
    });
  }
  
  // Check if user is organizer or admin
  if (match.organizer.toString() !== user._id.toString() && user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Only organizers can cancel matches'
    });
  }
  
  match.status = 'cancelled';
  await match.save();

  res.status(200).json({
    success: true,
    message: 'Match cancelled successfully'
  });
}

// Join match
async function joinMatch(req, res, matchId) {
  const user = await authenticate(req);
  const match = await Match.findOne({ matchId });

  if (!match) {
    return res.status(404).json({
      success: false,
      message: 'Match not found'
    });
  }

  if (match.status !== 'open') {
    return res.status(400).json({
      success: false,
      message: 'This match is not open for joining'
    });
  }

  try {
    match.addPlayer(user._id);
    await match.save();

    res.status(200).json({
      success: true,
      message: 'Successfully joined the match',
      data: { match }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
}

// Leave match
async function leaveMatch(req, res, matchId) {
  const user = await authenticate(req);
  const match = await Match.findOne({ matchId });

  if (!match) {
    return res.status(404).json({
      success: false,
      message: 'Match not found'
    });
  }

  if (match.status === 'completed' || match.status === 'cancelled') {
    return res.status(400).json({
      success: false,
      message: 'Cannot leave a completed or cancelled match'
    });
  }

  try {
    match.removePlayer(user._id);
    await match.save();

    res.status(200).json({
      success: true,
      message: 'Successfully left the match',
      data: { match }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
}
