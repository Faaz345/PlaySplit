// Vercel serverless function for auth login
import { auth } from '../../backend/src/config/firebase.js';
import { connectToDatabase } from '../../backend/src/config/database.js';
import User from '../../backend/src/models/User.js';

export default async function handler(req, res) {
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
    
    const { idToken } = req.body;
    
    if (!idToken) {
      return res.status(400).json({ 
        success: false, 
        message: 'Firebase ID token is required' 
      });
    }

    // Verify Firebase token
    const decodedToken = await auth.verifyIdToken(idToken);
    const { uid, email, name, picture } = decodedToken;
    
    // Find or create user in database
    let user = await User.findOne({ firebaseUid: uid });
    
    if (!user) {
      // Create new user
      user = new User({
        firebaseUid: uid,
        email,
        name: name || email.split('@')[0],
        profilePicture: picture,
        role: 'user',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await user.save();
    } else {
      // Update existing user info
      user.name = name || user.name;
      user.profilePicture = picture || user.profilePicture;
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
        }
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
      message: 'Internal server error'
    });
  }
}
