// Test endpoint to check environment variables
export default function handler(req, res) {
  const config = {
    mongodb_uri: process.env.MONGODB_URI ? 'SET' : 'NOT SET',
    jwt_secret: process.env.JWT_SECRET ? 'SET' : 'NOT SET',
    firebase_project_id: process.env.FIREBASE_PROJECT_ID || 'NOT SET',
    firebase_private_key: process.env.FIREBASE_PRIVATE_KEY ? 'SET' : 'NOT SET',
    firebase_client_email: process.env.FIREBASE_CLIENT_EMAIL || 'NOT SET',
    razorpay_key_id: process.env.RAZORPAY_KEY_ID || 'NOT SET',
    razorpay_key_secret: process.env.RAZORPAY_KEY_SECRET ? 'SET' : 'NOT SET',
    react_app_firebase_api_key: process.env.REACT_APP_FIREBASE_API_KEY || 'NOT SET',
    react_app_api_url: process.env.REACT_APP_API_URL || 'NOT SET'
  };

  res.status(200).json({
    message: 'Environment Variables Check',
    config,
    timestamp: new Date().toISOString()
  });
}
