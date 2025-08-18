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
    const pathParts = url.split('?')[0].replace('/api/matches', '').split('/').filter(Boolean);
    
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
  const matches = await Match.find({
    status: { $in: ['open', 'started'] },
    dateTime: { $gte: new Date() }
  })
  .populate('organizer', 'name profilePicture')
  .sort({ dateTime: 1 });

  res.status(200).json({
    success: true,
    data: { matches }
  });
}

// Create match
async function createMatch(req, res) {
  const user = await authenticate(req);
  const matchData = { ...req.body, organizer: user._id };
  
  // Generate unique match ID using UUID
  const { v4: uuidv4 } = require('uuid');
  matchData.matchId = uuidv4().substr(0, 8).toUpperCase();
  
  // Set defaults for quick matches
  if (matchData.isQuickMatch) {
    matchData.status = 'started';
    matchData.dateTime = matchData.dateTime || new Date();
    matchData.venue = matchData.venue || { name: 'TBD', address: 'To be determined' };
    matchData.duration = matchData.duration || 90;
    matchData.maxPlayers = matchData.maxPlayers || 100;
    matchData.costPerPlayer = matchData.costPerPlayer || 0;
    matchData.totalCost = matchData.costPerPlayer * matchData.maxPlayers;
  } else {
    // Ensure required fields are present for regular matches
    if (!matchData.title || !matchData.venue?.name || !matchData.dateTime) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields for regular match'
      });
    }
  }

  const newMatch = new Match(matchData);
  await newMatch.save();

  res.status(201).json({
    success: true,
    message: matchData.isQuickMatch ? 'Quick match created successfully' : 'Match created successfully',
    data: { match: newMatch }
  });
}

// Get specific match
async function getMatch(req, res, matchId) {
  const match = await Match.findOne({ matchId })
    .populate('organizer', 'name email profilePicture')
    .populate('players.user', 'name email profilePicture');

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
