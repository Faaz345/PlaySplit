// Consolidated Vercel serverless function for all auth operations
const { initializeFirebase } = require('../backend/src/config/firebase.js');
const { connectToDatabase } = require('../backend/src/config/database.js');
const User = require('../backend/src/models/User.js');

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

  try {
    await connectToDatabase();
    
    // Parse URL to determine endpoint
    const { url } = req;
    const path = url.split('?')[0].replace('/api/auth', '');
    
    // Route to appropriate handler based on path
    if (path.startsWith('/login')) {
      return await handleLogin(req, res);
    } else if (path.startsWith('/register')) {
      return await handleRegister(req, res);
    } else if (path.startsWith('/profile')) {
      return await handleProfile(req, res);
    } else if (path.startsWith('/refresh')) {
      return await handleRefresh(req, res);
    } else if (path.startsWith('/logout')) {
      return await handleLogout(req, res);
    } else if (path.startsWith('/account')) {
      return await handleAccount(req, res);
    } else if (path === '' || path === '/') {
      return await handleAuthInfo(req, res);
    } else {
      return res.status(404).json({ success: false, message: 'Auth endpoint not found' });
    }
    
  } catch (error) {
    console.error('Auth API error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Authentication helper
async function authenticate(req) {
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
}
async function handleLogin(req, res) {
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

// Profile handler
async function handleProfile(req, res) {
  try {
    if (req.method === 'GET') {
      // Get profile
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          success: false,
          message: 'No authorization header provided'
        });
      }

      const token = authHeader.split(' ')[1];
      
      if (!admin) {
        return res.status(503).json({ 
          success: false, 
          message: 'Firebase not initialized' 
        });
      }

      // Verify Firebase token
      const decodedToken = await admin.auth().verifyIdToken(token);
      const { uid } = decodedToken;
      
      // Find user in database
      const user = await User.findOne({ firebaseUid: uid });
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found in database'
        });
      }
      
      return res.status(200).json({
        success: true,
        data: {
          user: {
            id: user._id,
            uid: user.firebaseUid,
            email: user.email,
            name: user.name,
            phone: user.phone,
            profilePicture: user.profilePicture,
            role: user.role,
            isActive: user.isActive,
            preferences: user.preferences,
            stats: user.stats
          }
        }
      });
    } 
    else if (req.method === 'PUT') {
      // Update profile
      const user = await authenticate(req);
      const updates = req.body;
      const updatedUser = await User.findByIdAndUpdate(user._id, updates, { new: true });
      
      return res.status(200).json({
        success: true,
        data: { user: updatedUser },
        message: 'Profile updated successfully'
      });
    }
    else {
      return res.status(405).json({ 
        success: false, 
        message: 'Method not allowed' 
      });
    }
    
  } catch (error) {
    console.error('Profile handler error:', error);
    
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
    
    if (error.message === 'No authorization header provided' || error.message === 'User not found') {
      return res.status(401).json({
        success: false,
        message: error.message
      });
    }
    
    return res.status(500).json({
      success: false,
      message: 'Internal server error: ' + error.message
    });
  }
}

// Logout handler
async function handleLogout(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false, 
      message: 'Method not allowed' 
    });
  }

  // For Firebase auth, logout is handled client-side
  // Just return success
  res.status(200).json({
    success: true,
    message: 'Logout successful'
  });
}

// Refresh handler
async function handleRefresh(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false, 
      message: 'Method not allowed' 
    });
  }

  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No authorization header provided'
      });
    }

    const token = authHeader.split(' ')[1];
    
    if (!admin) {
      return res.status(503).json({ 
        success: false, 
        message: 'Firebase not initialized' 
      });
    }

    // Verify Firebase token
    const decodedToken = await admin.auth().verifyIdToken(token);
    const { uid } = decodedToken;
    
    // Find user in database
    const user = await User.findOne({ firebaseUid: uid });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Session refreshed',
      data: {
        user: {
          id: user._id,
          uid: user.firebaseUid,
          email: user.email,
          name: user.name,
          phone: user.phone,
          profilePicture: user.profilePicture,
          role: user.role,
          isActive: user.isActive,
          preferences: user.preferences,
          stats: user.stats
        }
      }
    });
  } catch (error) {
    console.error('Refresh error:', error);
    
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
}

// Register handler (same as login since we use Firebase Auth)
async function handleRegister(req, res) {
  return handleLogin(req, res);
}

// Account handler
async function handleAccount(req, res) {
  return handleProfile(req, res);
}

// Auth info handler
async function handleAuthInfo(req, res) {
  try {
    const user = await authenticate(req);
    return res.status(200).json({
      success: true,
      data: { user, authenticated: true }
    });
  } catch (error) {
    return res.status(200).json({
      success: true,
      data: { authenticated: false }
    });
  }
}
