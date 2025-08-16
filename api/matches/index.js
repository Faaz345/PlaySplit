// Vercel serverless function for matches
import mongoose from 'mongoose';

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectToDatabase() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(process.env.MONGODB_URI, opts).then((mongoose) => {
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

// Match schema
const matchSchema = new mongoose.Schema({
  matchId: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  organizer: { type: String, required: true },
  venue: {
    name: { type: String, required: true },
    address: { type: String, required: true }
  },
  dateTime: { type: Date, required: true },
  duration: { type: Number, required: true },
  maxPlayers: { type: Number, required: true },
  costPerPlayer: { type: Number, default: 0 },
  status: { 
    type: String, 
    enum: ['open', 'started', 'completed', 'cancelled'], 
    default: 'open' 
  },
  isQuickMatch: { type: Boolean, default: false },
  players: [{
    user: { type: String, required: true },
    joinedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['joined', 'opted-out'], default: 'joined' },
    paymentStatus: { type: String, enum: ['pending', 'paid'], default: 'pending' }
  }]
}, { timestamps: true });

const Match = mongoose.models.Match || mongoose.model('Match', matchSchema);

export default async function handler(req, res) {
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
      // Create new match
      const matchData = req.body;
      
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
