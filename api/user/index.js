// Consolidated user API endpoints
const { initializeFirebase } = require('../../backend/src/config/firebase.js');
const { connectToDatabase } = require('../../backend/src/config/database.js');
const User = require('../../backend/src/models/User.js');
const Match = require('../../backend/src/models/Match.js');

const admin = initializeFirebase();

module.exports = async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ 
      success: false, 
      message: 'Method not allowed' 
    });
  }

  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'No token provided' 
      });
    }

    if (!admin) {
      return res.status(503).json({ 
        success: false, 
        message: 'Firebase not initialized' 
      });
    }

    const decodedToken = await admin.auth().verifyIdToken(token);
    await connectToDatabase();
    
    // Find user in database
    const user = await User.findOne({ firebaseUid: decodedToken.uid });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Parse URL to determine endpoint
    const { url } = req;
    const urlParts = url.split('/');
    const endpoint = urlParts[3]; // after /api/user/

    if (endpoint === 'matches' || !endpoint) {
      // Get user's matches
      const { page = 1, limit = 10, status } = req.query;
      const skip = (page - 1) * limit;

      let matchQuery = {
        $or: [
          { organizer: user._id },
          { 'players.user': user._id }
        ]
      };

      if (status && status !== 'all') {
        matchQuery.status = status;
      }

      const totalMatches = await Match.countDocuments(matchQuery);
      const matches = await Match.find(matchQuery)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('organizer', 'name email')
        .populate('players.user', 'name email');

      const formattedMatches = matches.map(match => ({
        id: match._id,
        title: match.title,
        description: match.description,
        sport: match.sport,
        location: match.location,
        dateTime: match.dateTime,
        entryFee: match.entryFee,
        maxParticipants: match.maxParticipants,
        status: match.status,
        createdAt: match.createdAt,
        organizer: {
          id: match.organizer._id,
          name: match.organizer.name,
          email: match.organizer.email,
          isCurrentUser: match.organizer._id.toString() === user._id.toString()
        },
        players: match.players.map(p => ({
          id: p.user._id,
          name: p.user.name,
          email: p.user.email,
          isCurrentUser: p.user._id.toString() === user._id.toString()
        })),
        winner: match.winner ? {
          id: match.winner._id,
          name: match.winner.name,
          email: match.winner.email,
          isCurrentUser: match.winner._id.toString() === user._id.toString()
        } : null,
        participantCount: match.players.length,
        isUserParticipant: match.players.some(p => p.user._id.toString() === user._id.toString()),
        isUserCreator: match.organizer._id.toString() === user._id.toString()
      }));

      const totalPages = Math.ceil(totalMatches / limit);
      const hasNextPage = page < totalPages;
      const hasPrevPage = page > 1;

      res.status(200).json({
        success: true,
        data: {
          matches: formattedMatches,
          pagination: {
            currentPage: parseInt(page),
            totalPages,
            totalMatches,
            hasNextPage,
            hasPrevPage,
            limit: parseInt(limit)
          }
        }
      });

    } else if (endpoint === 'stats') {
      // Get user statistics
      const userMatches = await Match.find({
        $or: [
          { organizer: user._id },
          { 'players.user': user._id }
        ]
      });

      const totalMatches = userMatches.length;
      const wonMatches = userMatches.filter(match => 
        match.status === 'completed' && 
        match.winner && 
        match.winner.toString() === user._id.toString()
      ).length;
      
      const lostMatches = userMatches.filter(match => 
        match.status === 'completed' && 
        match.winner && 
        match.winner.toString() !== user._id.toString()
      ).length;
      
      const pendingMatches = userMatches.filter(match => 
        match.status === 'pending' || match.status === 'active'
      ).length;
      
      const completedMatches = userMatches.filter(match => 
        match.status === 'completed'
      ).length;

      const winPercentage = completedMatches > 0 ? 
        Math.round((wonMatches / completedMatches) * 100) : 0;

      const totalEarnings = wonMatches * 100;
      
      const recentMatches = await Match.find({
        $or: [
          { organizer: user._id },
          { 'players.user': user._id }
        ]
      })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('organizer', 'name email')
      .populate('players.user', 'name email');

      res.status(200).json({
        success: true,
        data: {
          overview: {
            totalMatches,
            wonMatches,
            lostMatches,
            pendingMatches,
            completedMatches,
            winPercentage,
            totalEarnings
          },
          monthlyStats: {
            matchesThisMonth: userMatches.filter(match => {
              const matchDate = new Date(match.createdAt);
              const now = new Date();
              return matchDate.getMonth() === now.getMonth() && 
                     matchDate.getFullYear() === now.getFullYear();
            }).length
          },
          recentActivity: recentMatches.map(match => ({
            id: match._id,
            title: match.title,
            status: match.status,
            createdAt: match.createdAt,
            participants: match.players.length,
            isCreator: match.organizer._id.toString() === user._id.toString()
          }))
        }
      });

    } else {
      res.status(404).json({
        success: false,
        message: 'User endpoint not found'
      });
    }

  } catch (error) {
    console.error('User API error:', error);
    
    if (error.code === 'auth/id-token-expired') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again.'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Internal server error: ' + error.message
    });
  }
};
