// Admin analytics endpoint
const { initializeFirebase } = require('../../backend/src/config/firebase.js');
const { connectToDatabase } = require('../../backend/src/config/database.js');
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
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await connectToDatabase();
    
    const matches = await Match.find({});
    
    const totalMatches = matches.length;
    const activeMatches = matches.filter(m => m.status === 'open').length;
    const completedMatches = matches.filter(m => m.status === 'completed').length;
    const totalRevenue = matches.reduce((sum, match) => {
      return sum + (match.costPerPlayer * (match.players?.length || 0));
    }, 0);
    
    // Monthly data for charts
    const monthlyData = {};
    matches.forEach(match => {
      const month = new Date(match.createdAt).toISOString().substring(0, 7);
      if (!monthlyData[month]) {
        monthlyData[month] = { matches: 0, revenue: 0, players: 0 };
      }
      monthlyData[month].matches += 1;
      monthlyData[month].revenue += match.costPerPlayer * (match.players?.length || 0);
      monthlyData[month].players += match.players?.length || 0;
    });
    
    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalMatches,
          activeMatches,
          completedMatches,
          totalRevenue,
          averagePlayersPerMatch: totalMatches > 0 ? matches.reduce((sum, m) => sum + (m.players?.length || 0), 0) / totalMatches : 0
        },
        monthly: monthlyData
      }
    });

  } catch (error) {
    console.error('Admin analytics API error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
