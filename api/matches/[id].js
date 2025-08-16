// Vercel serverless function for individual match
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

// Match schema (same as in index.js)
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
  const { id } = req.query;
  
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
      // Get single match by ID
      const match = await Match.findOne({ matchId: id });
      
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
    else if (req.method === 'PUT') {
      // Update match
      const updateData = req.body;
      const match = await Match.findOneAndUpdate(
        { matchId: id },
        updateData,
        { new: true, runValidators: true }
      );
      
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
    else if (req.method === 'DELETE') {
      // Delete match
      const match = await Match.findOneAndDelete({ matchId: id });
      
      if (!match) {
        return res.status(404).json({
          success: false,
          message: 'Match not found'
        });
      }
      
      res.status(200).json({
        success: true,
        message: 'Match deleted successfully'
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
