const { connectToDatabase } = require('../backend/src/config/database.js');
const mongoose = require('mongoose');

module.exports = async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false, 
      message: 'Method not allowed' 
    });
  }

  try {
    await connectToDatabase();
    
    const { action, secret } = req.body;
    
    // Simple security check
    if (secret !== 'cleanup2025') {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized'
      });
    }
    
    if (action === 'drop-matchcode-index') {
      // Drop the problematic matchCode index
      const db = mongoose.connection.db;
      const collection = db.collection('matches');
      
      try {
        await collection.dropIndex('matchCode_1');
        console.log('Dropped matchCode_1 index');
      } catch (error) {
        console.log('Index might not exist:', error.message);
      }
      
      // List all indexes
      const indexes = await collection.indexes();
      console.log('Current indexes:', indexes);
      
      return res.status(200).json({
        success: true,
        message: 'Cleanup completed',
        indexes: indexes
      });
    }
    
    if (action === 'list-indexes') {
      const db = mongoose.connection.db;
      const collection = db.collection('matches');
      const indexes = await collection.indexes();
      
      return res.status(200).json({
        success: true,
        indexes: indexes
      });
    }
    
    if (action === 'count-matches') {
      const db = mongoose.connection.db;
      const collection = db.collection('matches');
      const count = await collection.countDocuments();
      
      return res.status(200).json({
        success: true,
        count: count
      });
    }
    
    return res.status(400).json({
      success: false,
      message: 'Invalid action'
    });
    
  } catch (error) {
    console.error('DB cleanup error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message
    });
  }
};
