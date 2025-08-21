# PlaySplit - Technical Specifications & Code Examples

## 🔧 Detailed Technical Implementation

### Package Dependencies

#### Frontend (package.json)
```json
{
  "name": "playsplit-frontend",
  "version": "1.0.0",
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.8.0",
    "react-scripts": "5.0.1",
    "axios": "^1.3.0",
    "framer-motion": "^10.0.0",
    "react-hot-toast": "^2.4.0",
    "react-helmet-async": "^2.0.0",
    "react-icons": "^4.7.0",
    "firebase": "^9.17.0"
  },
  "devDependencies": {
    "tailwindcss": "^3.2.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0"
  }
}
```

#### Backend (package.json)
```json
{
  "name": "playsplit-backend",
  "version": "1.0.0",
  "dependencies": {
    "express": "^4.18.0",
    "mongoose": "^7.0.0",
    "firebase-admin": "^11.5.0",
    "express-validator": "^6.14.0",
    "express-rate-limit": "^6.7.0",
    "helmet": "^6.0.0",
    "cors": "^2.8.5",
    "dotenv": "^16.0.0",
    "socket.io": "^4.6.0",
    "razorpay": "^2.8.0",
    "crypto": "^1.0.1",
    "uuid": "^9.0.0",
    "morgan": "^1.10.0"
  },
  "devDependencies": {
    "nodemon": "^2.0.20"
  },
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

### Key Configuration Files

#### Tailwind Config (frontend/tailwind.config.js)
```javascript
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        grass: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
      },
      backgroundImage: {
        'grass-gradient': 'linear-gradient(135deg, #15803d 0%, #166534 50%, #14532d 100%)',
      }
    },
  },
  plugins: [],
}
```

#### Express Server Setup (backend/server.js)
```javascript
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { Server } = require('socket.io');
const http = require('http');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(helmet());
app.use(morgan('combined'));
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP'
});
app.use(limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Make io available to routes
app.set('io', io);

// Routes
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/users', require('./src/routes/users'));
app.use('/api/matches', require('./src/routes/matches'));
app.use('/api/payments', require('./src/routes/payments'));
app.use('/api/admin', require('./src/routes/admin'));

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB Atlas'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
```

### Authentication Implementation

#### Firebase Config (frontend/src/config/firebase.js)
```javascript
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export default app;
```

#### Auth Context (frontend/src/contexts/AuthContext.js)
```javascript
import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';
import api from '../config/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      const token = await user.getIdToken();
      
      // Send token to backend
      const response = await api.post('/auth/login', {
        firebaseToken: token,
        userData: {
          name: user.displayName,
          email: user.email,
          profilePicture: user.photoURL
        }
      });

      if (response.data.success) {
        setUserProfile(response.data.data.user);
        toast.success('Login successful!');
        return response.data.data.user;
      }
    } catch (error) {
      console.error('Google login error:', error);
      toast.error('Login failed. Please try again.');
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      setUserProfile(null);
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Logout failed');
    }
  };

  const fetchUserProfile = async () => {
    try {
      const response = await api.get('/auth/profile');
      if (response.data.success) {
        setUserProfile(response.data.data.user);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        await fetchUserProfile();
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userProfile,
    loginWithGoogle,
    logout,
    fetchUserProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
```

### API Configuration

#### Axios Setup (frontend/src/config/api.js)
```javascript
import axios from 'axios';
import { auth } from './firebase';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    try {
      const user = auth.currentUser;
      if (user) {
        const token = await user.getIdToken();
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const { response } = error;
    
    if (!response) {
      toast.error('Network error. Please check your connection.');
      return Promise.reject(error);
    }

    const { status, data } = response;

    switch (status) {
      case 401:
        if (auth.currentUser) {
          toast.error('Session expired. Please login again.');
        }
        break;
      case 403:
        toast.error(data.message || 'Access forbidden');
        break;
      case 429:
        toast.error('Too many requests. Please try again later.');
        break;
      case 500:
        toast.error('Server error. Please try again later.');
        break;
      default:
        toast.error(data.message || `Error: ${status}`);
    }

    return Promise.reject(error);
  }
);

export default api;
```

### Database Models

#### User Model (backend/src/models/User.js)
```javascript
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  firebaseUid: {
    type: String,
    required: true,
    unique: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    sparse: true
  },
  profilePicture: {
    type: String,
    default: null
  },
  role: {
    type: String,
    enum: ['player', 'admin'],
    default: 'player'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  stats: {
    matchesPlayed: { type: Number, default: 0 },
    matchesOrganized: { type: Number, default: 0 },
    totalPaid: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 }
  },
  preferences: {
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true }
    },
    preferredPaymentMethod: {
      type: String,
      enum: ['upi', 'card', 'cash'],
      default: 'upi'
    }
  }
}, {
  timestamps: true
});

// Indexes for performance
userSchema.index({ email: 1 });
userSchema.index({ firebaseUid: 1 });
userSchema.index({ role: 1, isActive: 1 });

module.exports = mongoose.model('User', userSchema);
```

#### Match Model (backend/src/models/Match.js)
```javascript
const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const matchSchema = new mongoose.Schema({
  matchId: {
    type: String,
    unique: true,
    default: () => uuidv4().substring(0, 8).toUpperCase()
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  venue: {
    name: { type: String, required: true },
    address: { type: String, required: true },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  dateTime: {
    type: Date,
    required: true
  },
  duration: {
    type: Number,
    required: true,
    min: 30,
    max: 300
  },
  maxPlayers: {
    type: Number,
    required: true,
    min: 6,
    max: 22
  },
  turfType: {
    type: String,
    enum: ['full', 'half', '7v7', '5v5'],
    required: true
  },
  totalCost: {
    type: Number,
    required: true,
    min: 0
  },
  costPerPlayer: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['draft', 'open', 'started', 'completed', 'cancelled', 'pending-details'],
    default: 'open'
  },
  players: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: ['joined', 'left'],
      default: 'joined'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending'
    },
    amountToPay: {
      type: Number,
      default: 0
    },
    paymentDetails: {
      method: String,
      transactionId: String,
      paidAt: Date
    }
  }],
  isQuickMatch: {
    type: Boolean,
    default: false
  },
  quickMatchData: {
    actualEndTime: Date,
    actualDuration: Number
  },
  detailsCompletedAt: Date
}, {
  timestamps: true
});

// Virtual for joined players count
matchSchema.virtual('joinedPlayers').get(function() {
  return this.players.filter(p => p.status === 'joined');
});

// Method to add player
matchSchema.methods.addPlayer = function(userId) {
  const existingPlayer = this.players.find(p => 
    p.user.toString() === userId.toString() && p.status === 'joined'
  );
  
  if (existingPlayer) {
    throw new Error('You are already part of this match');
  }
  
  if (this.joinedPlayers.length >= this.maxPlayers) {
    throw new Error('Match is full');
  }
  
  this.players.push({
    user: userId,
    status: 'joined',
    amountToPay: this.costPerPlayer
  });
};

// Method to remove player
matchSchema.methods.removePlayer = function(userId) {
  const playerIndex = this.players.findIndex(p => 
    p.user.toString() === userId.toString() && p.status === 'joined'
  );
  
  if (playerIndex === -1) {
    throw new Error('You are not part of this match');
  }
  
  this.players[playerIndex].status = 'left';
};

// Method to update payment status
matchSchema.methods.updatePaymentStatus = function(userId, status, details = {}) {
  const player = this.players.find(p => 
    p.user.toString() === userId.toString() && p.status === 'joined'
  );
  
  if (player) {
    player.paymentStatus = status;
    if (details.method) player.paymentDetails.method = details.method;
    if (details.transactionId) player.paymentDetails.transactionId = details.transactionId;
    if (status === 'paid') player.paymentDetails.paidAt = new Date();
  }
};

// Indexes
matchSchema.index({ matchId: 1 });
matchSchema.index({ organizer: 1 });
matchSchema.index({ status: 1, dateTime: 1 });
matchSchema.index({ 'players.user': 1 });

module.exports = mongoose.model('Match', matchSchema);
```

### Socket.io Implementation

#### Real-time Events (backend/server.js addition)
```javascript
// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  // Join match room
  socket.on('join-match', (matchId) => {
    socket.join(`match-${matchId}`);
    console.log(`User ${socket.id} joined match room: ${matchId}`);
  });
  
  // Leave match room
  socket.on('leave-match', (matchId) => {
    socket.leave(`match-${matchId}`);
    console.log(`User ${socket.id} left match room: ${matchId}`);
  });
  
  // Join admin room
  socket.on('join-admin', () => {
    socket.join('admin-room');
    console.log(`Admin ${socket.id} joined admin room`);
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});
```

### Payment Integration

#### Razorpay Configuration (backend/src/config/razorpay.js)
```javascript
const Razorpay = require('razorpay');
const crypto = require('crypto');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const generateMatchPaymentLink = async (matchId, userId, amount, customerInfo) => {
  try {
    const options = {
      amount: amount * 100, // amount in paise
      currency: 'INR',
      accept_partial: false,
      first_min_partial_amount: amount * 100,
      expire_by: Math.floor(Date.now() / 1000) + (24 * 60 * 60), // 24 hours
      reference_id: `match_${matchId}_${userId}`,
      description: `Payment for match: ${matchId}`,
      customer: {
        name: customerInfo.name,
        contact: customerInfo.phone || '',
        email: customerInfo.email,
      },
      notify: {
        sms: true,
        email: true,
      },
      reminder_enable: true,
      notes: {
        matchId: matchId,
        userId: userId,
        type: 'match_payment'
      },
      callback_url: `${process.env.CLIENT_URL}/payment/success`,
      callback_method: 'get'
    };

    const paymentLink = await razorpay.paymentLink.create(options);
    return paymentLink;
  } catch (error) {
    console.error('Razorpay payment link creation error:', error);
    throw error;
  }
};

const verifyPaymentSignature = (orderId, paymentId, signature) => {
  const body = orderId + '|' + paymentId;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body.toString())
    .digest('hex');
  
  return expectedSignature === signature;
};

const verifyWebhookSignature = (body, signature, secret) => {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(body.toString())
    .digest('hex');
  
  return expectedSignature === signature;
};

module.exports = {
  razorpay,
  generateMatchPaymentLink,
  verifyPaymentSignature,
  verifyWebhookSignature
};
```

### Component Examples

#### Protected Route Component
```javascript
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../ui/LoadingSpinner';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { currentUser, userProfile } = useAuth();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!userProfile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (adminOnly && userProfile.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
```

#### Loading Spinner Component
```javascript
import React from 'react';
import { motion } from 'framer-motion';

const LoadingSpinner = ({ size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <motion.div
        className={`${sizeClasses[size]} border-4 border-grass-200 border-t-grass-600 rounded-full`}
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      />
    </div>
  );
};

export default LoadingSpinner;
```

### Database Indexes & Optimization

```javascript
// MongoDB indexes for optimal performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "firebaseUid": 1 }, { unique: true });
db.users.createIndex({ "role": 1, "isActive": 1 });

db.matches.createIndex({ "matchId": 1 }, { unique: true });
db.matches.createIndex({ "organizer": 1 });
db.matches.createIndex({ "status": 1, "dateTime": 1 });
db.matches.createIndex({ "players.user": 1 });
db.matches.createIndex({ "dateTime": 1 });

db.payments.createIndex({ "paymentId": 1 }, { unique: true });
db.payments.createIndex({ "user": 1 });
db.payments.createIndex({ "match": 1 });
db.payments.createIndex({ "status": 1 });
db.payments.createIndex({ "razorpayPaymentId": 1 }, { sparse: true });
```

---

*This technical specification provides detailed implementation examples for all major components of the PlaySplit website. Use this as a reference for maintaining consistent code patterns and understanding the system architecture.*
