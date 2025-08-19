// Dynamic route handler for individual match operations (/api/matches/[id])
const { initializeFirebase } = require('../../backend/src/config/firebase.js');
const { connectToDatabase } = require('../../backend/src/config/database.js');
const Match = require('../../backend/src/models/Match.js');
const User = require('../../backend/src/models/User.js');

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
    
    const { id } = req.query;
    console.log('Dynamic route - Match ID from query:', id);
    console.log('Dynamic route - Full URL:', req.url);
    console.log('Dynamic route - Method:', req.method);
    
    if (req.method === 'GET') {
      return await getMatch(req, res, id);
    } else if (req.method === 'PUT') {
      return await updateMatch(req, res, id);
    } else if (req.method === 'DELETE') {
      return await deleteMatch(req, res, id);
    }
    
    return res.status(405).json({ success: false, message: 'Method not allowed' });
    
  } catch (error) {
    console.error('Dynamic route error:', error);
    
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

// Get specific match
async function getMatch(req, res, matchId) {
  try {
    console.log('Dynamic route - Looking for match with ID:', matchId);
    
    // First try to find by matchId
    let match = await Match.findOne({ matchId })
      .populate('organizer', 'name email profilePicture')
      .populate('players.user', 'name email profilePicture');
    
    console.log('Dynamic route - Match found by matchId:', match ? 'Yes' : 'No');
    
    // If not found by matchId, try by _id (in case frontend is passing MongoDB _id)
    if (!match && matchId.length === 24) {
      console.log('Dynamic route - Trying to find by _id:', matchId);
      match = await Match.findById(matchId)
        .populate('organizer', 'name email profilePicture')
        .populate('players.user', 'name email profilePicture');
      console.log('Dynamic route - Match found by _id:', match ? 'Yes' : 'No');
    }
    
    // If still not found, let's check what matches exist
    if (!match) {
      console.log('Dynamic route - No match found, checking recent matches...');
      const recentMatches = await Match.find({}).limit(5).select('matchId _id title');
      console.log('Dynamic route - Recent matches:', recentMatches);
      
      return res.status(404).json({
        success: false,
        message: 'Match not found',
        debug: {
          searchedId: matchId,
          recentMatches: recentMatches.map(m => ({ id: m._id, matchId: m.matchId, title: m.title }))
        }
      });
    }
    
    console.log('Dynamic route - Match found successfully:', match.matchId);

    res.status(200).json({
      success: true,
      data: { match }
    });
  } catch (error) {
    console.error('Dynamic route - Get match error:', error);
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
