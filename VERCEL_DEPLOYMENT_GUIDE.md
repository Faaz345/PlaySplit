# PlaySplit Vercel Deployment Guide 🚀

Complete step-by-step guide to deploy both frontend and backend to Vercel's free Hobby plan.

## 📋 Prerequisites

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Login to Vercel**
```bash
vercel login
```

3. **Ensure you have:**
   - MongoDB Atlas connection string
   - Razorpay API keys (test/live)
   - Firebase project credentials

---

## 🎯 Deployment Strategy

- **Frontend**: Deploy as static React app → `https://playsplit.vercel.app`
- **Backend**: Deploy as serverless functions → `https://playsplit-api.vercel.app`

---

## 📁 Step 1: Prepare Repository

### **Initialize Git Repository**
```bash
cd "C:\Users\faazr\Desktop\PlaySplit Website v3"

# Initialize git if not already done
git init

# Create .gitignore for root directory
echo "node_modules/
.env
.env.local
.env.production
.DS_Store
*.log
dist/
build/" > .gitignore

# Add all files
git add .

# Initial commit
git commit -m "Initial commit: PlaySplit MERN app with Firebase & Razorpay"
```

---

## 🌐 Step 2: Deploy Backend API

### **Navigate to Backend Directory**
```bash
cd backend
```

### **Create Vercel Project for Backend**
```bash
# Link to Vercel (creates new project)
vercel --name playsplit-api

# When prompted:
# ? Set up and deploy? [Y/n] → Y
# ? Which scope? → Select your account
# ? Link to existing project? [y/N] → N
# ? What's your project's name? → playsplit-api
# ? In which directory is your code located? → ./
```

### **Add Environment Variables for Backend**
```bash
# MongoDB Connection
vercel env add MONGODB_URI
# Enter your MongoDB Atlas connection string:
# mongodb+srv://username:password@cluster.mongodb.net/playsplit

# Razorpay Keys
vercel env add RAZORPAY_KEY_ID
# Enter: rzp_test_xxxxxxxxxx (your Razorpay Key ID)

vercel env add RAZORPAY_KEY_SECRET  
# Enter: your_razorpay_secret

# Firebase Configuration
vercel env add FIREBASE_PROJECT_ID
# Enter: your-firebase-project-id

vercel env add FIREBASE_PRIVATE_KEY_ID
# Enter: your-private-key-id

vercel env add FIREBASE_PRIVATE_KEY
# Enter: "-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"

vercel env add FIREBASE_CLIENT_EMAIL
# Enter: your-service-account@your-project.iam.gserviceaccount.com

vercel env add FIREBASE_CLIENT_ID
# Enter: your-client-id

vercel env add FIREBASE_AUTH_URI
# Enter: https://accounts.google.com/o/oauth2/auth

vercel env add FIREBASE_TOKEN_URI
# Enter: https://oauth2.googleapis.com/token

# Other Environment Variables
vercel env add NODE_ENV
# Enter: production

vercel env add FRONTEND_URL
# Enter: https://playsplit.vercel.app

vercel env add CLIENT_URL  
# Enter: https://playsplit.vercel.app

vercel env add JWT_SECRET
# Enter: your-super-secret-jwt-key

vercel env add ADMIN_SECRET
# Enter: your-admin-secret-key
```

### **Deploy Backend**
```bash
# Deploy backend
vercel --prod

# Note the deployment URL (should be something like):
# https://playsplit-api.vercel.app
```

---

## 💻 Step 3: Update Frontend Configuration

### **Navigate to Frontend Directory**
```bash
cd ../frontend
```

### **Update Frontend Environment Variables**
Create/update `frontend/.env.production`:
```bash
echo "REACT_APP_API_BASE_URL=https://playsplit-api.vercel.app
REACT_APP_FIREBASE_API_KEY=your-firebase-api-key
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-firebase-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789012
REACT_APP_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
REACT_APP_FIREBASE_MEASUREMENT_ID=G-ABCDEFGHIJ
REACT_APP_RAZORPAY_KEY_ID=rzp_test_your_key_id
REACT_APP_NAME=PlaySplit
REACT_APP_VERSION=3.0
REACT_APP_ENVIRONMENT=production
GENERATE_SOURCEMAP=false" > .env.production
```

### **Update API Configuration**
Check if your `src/config/api.js` uses the environment variable:
```javascript
// Should look like this:
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';
```

---

## 🎨 Step 4: Deploy Frontend

### **Create Vercel Project for Frontend**
```bash
# Link to Vercel (creates new project)
vercel --name playsplit-frontend

# When prompted:
# ? Set up and deploy? [Y/n] → Y
# ? Which scope? → Select your account  
# ? Link to existing project? [y/N] → N
# ? What's your project's name? → playsplit-frontend
# ? In which directory is your code located? → ./
```

### **Add Environment Variables for Frontend**
```bash
# API Configuration
vercel env add REACT_APP_API_BASE_URL
# Enter: https://playsplit-api.vercel.app

# Firebase Configuration  
vercel env add REACT_APP_FIREBASE_API_KEY
# Enter: your-firebase-api-key

vercel env add REACT_APP_FIREBASE_AUTH_DOMAIN
# Enter: your-project.firebaseapp.com

vercel env add REACT_APP_FIREBASE_PROJECT_ID
# Enter: your-firebase-project-id

vercel env add REACT_APP_FIREBASE_STORAGE_BUCKET
# Enter: your-project.appspot.com

vercel env add REACT_APP_FIREBASE_MESSAGING_SENDER_ID
# Enter: 123456789012

vercel env add REACT_APP_FIREBASE_APP_ID  
# Enter: 1:123456789012:web:abcdef123456

vercel env add REACT_APP_FIREBASE_MEASUREMENT_ID
# Enter: G-ABCDEFGHIJ

# Razorpay Configuration
vercel env add REACT_APP_RAZORPAY_KEY_ID
# Enter: rzp_test_your_key_id

# App Configuration
vercel env add REACT_APP_NAME
# Enter: PlaySplit

vercel env add REACT_APP_VERSION
# Enter: 3.0

vercel env add REACT_APP_ENVIRONMENT
# Enter: production

vercel env add GENERATE_SOURCEMAP
# Enter: false
```

### **Deploy Frontend**
```bash
# Deploy frontend
vercel --prod

# Note the deployment URL (should be something like):
# https://playsplit-frontend.vercel.app or https://playsplit.vercel.app
```

---

## 🎯 Step 5: Custom Domain Setup (Optional)

### **Set Custom Domain for Frontend**
```bash
# Add custom domain to frontend
vercel domains add playsplit.vercel.app --scope your-username

# Add custom domain to backend  
vercel domains add playsplit-api.vercel.app --scope your-username
```

---

## 🔧 Step 6: Update CORS and Environment Variables

### **Update Backend CORS**
Your backend should now accept requests from your frontend domain. The `api/index.js` is already configured for:
- `https://playsplit.vercel.app`
- `https://playsplit-frontend.vercel.app`

### **Update Frontend API Base URL**
Ensure your frontend is calling the correct backend URL:
```bash
# Update environment variable if needed
vercel env rm REACT_APP_API_BASE_URL
vercel env add REACT_APP_API_BASE_URL
# Enter: https://playsplit-api.vercel.app
```

---

## 📊 Step 7: Test Deployment

### **Test Backend API**
```bash
# Test if backend is running
curl https://playsplit-api.vercel.app/health

# Test API endpoint
curl https://playsplit-api.vercel.app/api/matches
```

### **Test Frontend**
1. Open `https://playsplit.vercel.app` (or your deployed URL)
2. Check browser console for any errors
3. Test user registration/login
4. Test match creation and joining
5. Test payment flow (use Razorpay test cards)

---

## 🔄 Step 8: Subsequent Deployments

### **Deploy Changes to Backend**
```bash
cd backend
git add .
git commit -m "Update: your changes"
vercel --prod
```

### **Deploy Changes to Frontend** 
```bash
cd frontend
git add .
git commit -m "Update: your changes"  
vercel --prod
```

### **Auto-deploy with Git (Optional)**
Connect your projects to GitHub for automatic deployments:
```bash
# In each project directory
vercel git connect
```

---

## 🐛 Troubleshooting

### **Common Issues & Solutions**

#### **Backend Issues**
```bash
# Check logs
vercel logs https://playsplit-api.vercel.app

# Check environment variables
vercel env ls

# Test MongoDB connection
curl https://playsplit-api.vercel.app/health
```

#### **Frontend Issues**
```bash
# Check build logs
vercel logs https://playsplit.vercel.app

# Test locally with production env
npm run build
npx serve -s build -l 3000
```

#### **CORS Issues**
If getting CORS errors, update backend CORS configuration in `api/index.js`:
```javascript
origin: [
  'https://playsplit.vercel.app',
  'https://your-actual-frontend-url.vercel.app',
  'http://localhost:3000'
]
```

#### **Environment Variables Not Loading**
```bash
# Remove and re-add environment variable
vercel env rm VARIABLE_NAME
vercel env add VARIABLE_NAME

# Redeploy after updating env vars
vercel --prod
```

---

## ✅ Final Verification Checklist

- [ ] Backend API responds at `https://playsplit-api.vercel.app/health`
- [ ] Frontend loads at `https://playsplit.vercel.app`
- [ ] User registration/login works
- [ ] Match creation works
- [ ] Match joining works  
- [ ] Payment flow works (test mode)
- [ ] Admin dashboard accessible
- [ ] No CORS errors in browser console
- [ ] All environment variables set correctly

---

## 🔗 Final URLs

After successful deployment, your application will be available at:

- **Frontend**: https://playsplit.vercel.app
- **Backend API**: https://playsplit-api.vercel.app
- **API Health Check**: https://playsplit-api.vercel.app/health
- **API Documentation**: https://playsplit-api.vercel.app/api

---

## 📝 Important Notes

1. **Serverless Functions**: Your backend runs as serverless functions with 30-second timeout
2. **MongoDB Connection**: Uses connection pooling for efficient database connections
3. **Environment Variables**: All sensitive data is stored securely in Vercel
4. **CORS**: Configured for production domains
5. **Error Handling**: Comprehensive error handling for production
6. **Logging**: Vercel provides built-in logging for debugging

---

**🎉 Congratulations! Your PlaySplit app is now live on Vercel!**

For ongoing maintenance:
- Monitor logs: `vercel logs`
- Update environment variables: `vercel env add/rm`
- Redeploy: `vercel --prod`
