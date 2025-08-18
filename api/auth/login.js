// Vercel serverless function for auth login
const { initializeFirebase } = require('../../backend/src/config/firebase.js');
const { connectToDatabase } = require('../../backend/src/config/database.js');
const User = require('../../backend/src/models/User.js');

const admin = initializeFirebase();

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
    const { idToken } = req.body;
    
    if (!idToken) {
      return res.status(400).json({ 
        success: false, 
        message: 'Firebase ID token is required' 
      });
    }

    if (!admin) {
      return res.status(503).json({ 
        success: false, 
        message: 'Firebase not initialized' 
      });
    }

    // Verify Firebase token
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const { uid, email, name, picture, firebase } = decodedToken;
    
    // Determine auth provider from Firebase token
    let authProvider = 'email'; // default
    if (firebase?.sign_in_provider) {
      if (firebase.sign_in_provider === 'google.com') {
        authProvider = 'google';
      } else if (firebase.sign_in_provider === 'password') {
        authProvider = 'email';
      }
    }
    
    // Connect to database
    await connectToDatabase();
    
    // Find or create user in database
    let user = await User.findOne({ firebaseUid: uid });
    let isNewUser = false;
    
    if (!user) {
      // Create new user with all required fields
      user = new User({
        firebaseUid: uid,
        email,
        name: name || email.split('@')[0],
        phone: '',
        profilePicture: picture || '',
        authProvider,
        role: 'player', // Use correct enum value
        isActive: true,
        preferences: {
          notifications: {
            email: true,
            push: true
          },
          preferredPaymentMethod: 'upi'
        },
        stats: {
          matchesPlayed: 0,
          matchesOrganized: 0,
          totalPaid: 0,
          averageRating: 0
        }
      });
      
      await user.save();
      isNewUser = true;
    } else {
      // Update existing user info and ensure authProvider is set
      user.name = name || user.name;
      user.profilePicture = picture || user.profilePicture;
      
      // Set authProvider if not already set (for existing users)
      if (!user.authProvider) {
        user.authProvider = authProvider;
      }
      
      user.lastLogin = new Date();
      user.updatedAt = new Date();
      
      await user.save();
    }
    
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          uid: user.firebaseUid,
          email: user.email,
          name: user.name,
          profilePicture: user.profilePicture,
          role: user.role,
          isActive: user.isActive
        },
        isNewUser
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    
    if (error.code === 'auth/id-token-expired') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again.'
      });
    }
    
    if (error.code === 'auth/argument-error') {
      return res.status(400).json({
        success: false,
        message: 'Invalid token format.'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Internal server error: ' + error.message
    });
  }
}
