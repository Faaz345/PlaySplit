// Dynamic route handler for match actions (/api/matches/[id]/[action])
const { initializeFirebase } = require('../../../backend/src/config/firebase.js');
const { connectToDatabase } = require('../../../backend/src/config/database.js');
const Match = require('../../../backend/src/models/Match.js');
const User = require('../../../backend/src/models/User.js');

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
    
    const { id: matchId, action } = req.query;
    console.log('Action route - Match ID:', matchId, 'Action:', action);
    console.log('Action route - Method:', req.method);
    
    if (req.method !== 'POST') {
      return res.status(405).json({ success: false, message: 'Only POST method allowed for actions' });
    }
    
    if (action === 'join') {
      return await joinMatch(req, res, matchId);
    } else if (action === 'leave') {
      return await leaveMatch(req, res, matchId);
    }
    
    return res.status(404).json({ success: false, message: 'Action not found' });
    
  } catch (error) {
    console.error('Action route error:', error);
    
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
