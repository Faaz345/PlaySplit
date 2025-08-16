# Vercel Full-Stack Deployment Guide

Deploy both React frontend and Node.js backend API on Vercel using serverless functions.

## 🏗️ Architecture

```
PlaySplit on Vercel:
├── Frontend (Static Site)    → React build
├── API (Serverless Functions) → /api/* routes
├── Database                  → MongoDB Atlas
└── Authentication           → Firebase Admin
```

## ✅ What We've Set Up

### **1. Serverless API Functions**
- ✅ `/api/auth/profile.js` - Firebase authentication
- ✅ `/api/matches/index.js` - Get/Create matches
- ✅ `/api/matches/[id].js` - Individual match operations

### **2. Full-Stack Configuration**
- ✅ Updated `vercel.json` for full-stack deployment
- ✅ Added root `package.json` with backend dependencies
- ✅ Frontend API config updated for serverless functions

### **3. Database Integration**
- ✅ MongoDB connection with caching for serverless
- ✅ Mongoose models for data persistence
- ✅ Proper error handling and CORS

## 🚀 Deployment Steps

### **1. Install Dependencies**
```bash
cd "C:\Users\faazr\Desktop\PlaySplit Website v3"
npm install
cd frontend
npm install
cd ..
```

### **2. Deploy to Vercel**
```bash
npx vercel --prod
```

### **3. Configure Environment Variables**
In Vercel Dashboard → Project → Settings → Environment Variables:

**Backend Environment Variables:**
```
MONGODB_URI=mongodb+srv://playsplitadmin:tXv40BNlZH6M5eBb@playsplit-cluster.w9tdosf.mongodb.net/playsplit?retryWrites=true&w=majority&appName=PlaySplit-Cluster
JWT_SECRET=11b7f8e9b8a4c57fbc9c072e74f7e6df99ef6cb542f4c6f5ff8e92d38b4479b92a29cd91e3f0aef1e09840d7cc8fa93d
FIREBASE_PROJECT_ID=playsplit-694ef
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----
YOUR_FIREBASE_PRIVATE_KEY_HERE
-----END PRIVATE KEY-----"
FIREBASE_CLIENT_EMAIL=your-service-account@playsplit-694ef.iam.gserviceaccount.com
RAZORPAY_KEY_ID=rzp_test_R4yHE376UzBKEn
RAZORPAY_KEY_SECRET=ikTWd3dOGUDr0Zhz3MeIHTf8
```

**Frontend Environment Variables:**
```
REACT_APP_API_URL=/api
REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=playsplit-694ef.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=playsplit-694ef
REACT_APP_FIREBASE_STORAGE_BUCKET=playsplit-694ef.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
REACT_APP_FIREBASE_APP_ID=your_firebase_app_id
REACT_APP_RAZORPAY_KEY_ID=rzp_test_R4yHE376UzBKEn
```

## 🔗 API Routes

Your API will be available at:
- `https://your-project.vercel.app/api/auth/profile`
- `https://your-project.vercel.app/api/matches`
- `https://your-project.vercel.app/api/matches/[id]`

## 🎯 Benefits of This Approach

### ✅ **Advantages:**
- **Single Domain**: Frontend and API on same domain (no CORS issues)
- **Automatic Scaling**: Vercel handles traffic spikes
- **Fast Cold Starts**: Optimized serverless functions
- **Global CDN**: Fast loading worldwide
- **Free Tier**: Generous limits for development

### ⚠️ **Limitations to Consider:**
- **10-second timeout**: API functions have execution limit
- **Stateless**: No persistent connections or background jobs
- **Cold starts**: First request after inactivity may be slow

## 🔧 Local Development

```bash
# Install Vercel CLI globally
npm i -g vercel

# Start local development server
vercel dev

# This will run:
# - Frontend at http://localhost:3000
# - API functions at http://localhost:3000/api/*
```

## 📊 Monitoring & Debugging

### **View Function Logs:**
1. Go to Vercel Dashboard
2. Click on your project
3. Go to "Functions" tab
4. Click on any function to see logs

### **Common Issues:**
- **Timeout errors**: Optimize database queries
- **Memory issues**: Large payload handling
- **CORS errors**: Check headers in serverless functions

## 🚦 Testing Your Deployment

### **Test API Endpoints:**
```bash
# Test authentication
curl https://your-project.vercel.app/api/auth/profile

# Test matches
curl https://your-project.vercel.app/api/matches

# Test individual match
curl https://your-project.vercel.app/api/matches/MATCH123
```

## 🔄 Adding More API Routes

To add more functionality, create new files in the `/api` folder:

```
api/
├── auth/
│   ├── profile.js
│   └── register.js
├── matches/
│   ├── index.js
│   ├── [id].js
│   └── [id]/
│       ├── join.js
│       └── leave.js
├── payments/
│   ├── create.js
│   └── verify.js
└── users/
    └── profile.js
```

## 🎉 Expected Result

After deployment:
- ✅ **Frontend**: React app loads correctly
- ✅ **API**: Serverless functions respond
- ✅ **Database**: MongoDB Atlas connected
- ✅ **Authentication**: Firebase working
- ✅ **Same Domain**: No CORS issues

Your PlaySplit app will be fully functional as a serverless full-stack application on Vercel! 🚀

## 📝 Next Steps

1. Deploy with `npx vercel --prod`
2. Configure all environment variables
3. Test API endpoints
4. Add more serverless functions as needed
5. Monitor function performance and logs

This approach gives you the best of both worlds - the simplicity of a single platform deployment with the power of a full-stack application!
