# 🚀 PlaySplit Vercel Quick Deploy

## 📋 Before You Start

1. Install Vercel CLI: `npm install -g vercel`
2. Login: `vercel login`
3. Have ready: MongoDB Atlas URI, Razorpay keys, Firebase credentials

---

## ⚡ Quick Commands

### **Step 1: Initialize Git**
```bash
cd "C:\Users\faazr\Desktop\PlaySplit Website v3"
git init
git add .
git commit -m "Initial commit: PlaySplit MERN app"
```

### **Step 2: Deploy Backend**
```bash
cd backend
vercel --name playsplit-api

# Add environment variables (when prompted, enter your actual values):
vercel env add MONGODB_URI                    # Your MongoDB Atlas connection string
vercel env add RAZORPAY_KEY_ID               # rzp_test_xxxxxxxxxx
vercel env add RAZORPAY_KEY_SECRET           # Your Razorpay secret
vercel env add FIREBASE_PROJECT_ID           # your-firebase-project-id
vercel env add FIREBASE_PRIVATE_KEY_ID       # your-private-key-id
vercel env add FIREBASE_PRIVATE_KEY          # "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
vercel env add FIREBASE_CLIENT_EMAIL         # service-account@project.iam.gserviceaccount.com
vercel env add FIREBASE_CLIENT_ID            # your-client-id
vercel env add FIREBASE_AUTH_URI             # https://accounts.google.com/o/oauth2/auth
vercel env add FIREBASE_TOKEN_URI            # https://oauth2.googleapis.com/token
vercel env add NODE_ENV                      # production
vercel env add FRONTEND_URL                  # https://playsplit.vercel.app
vercel env add CLIENT_URL                    # https://playsplit.vercel.app
vercel env add JWT_SECRET                    # your-jwt-secret
vercel env add ADMIN_SECRET                  # your-admin-secret

# Deploy
vercel --prod
```

### **Step 3: Deploy Frontend**
```bash
cd ../frontend
vercel --name playsplit-frontend

# Add environment variables:
vercel env add REACT_APP_API_BASE_URL        # https://playsplit-api.vercel.app
vercel env add REACT_APP_FIREBASE_API_KEY    # your-firebase-api-key
vercel env add REACT_APP_FIREBASE_AUTH_DOMAIN # your-project.firebaseapp.com
vercel env add REACT_APP_FIREBASE_PROJECT_ID # your-firebase-project-id
vercel env add REACT_APP_FIREBASE_STORAGE_BUCKET # your-project.appspot.com
vercel env add REACT_APP_FIREBASE_MESSAGING_SENDER_ID # 123456789012
vercel env add REACT_APP_FIREBASE_APP_ID     # 1:123456789012:web:abcdef123456
vercel env add REACT_APP_FIREBASE_MEASUREMENT_ID # G-ABCDEFGHIJ
vercel env add REACT_APP_RAZORPAY_KEY_ID     # rzp_test_your_key_id
vercel env add REACT_APP_NAME                # PlaySplit
vercel env add REACT_APP_VERSION             # 3.0
vercel env add REACT_APP_ENVIRONMENT         # production
vercel env add GENERATE_SOURCEMAP            # false

# Deploy
vercel --prod
```

### **Step 4: Test**
```bash
# Test backend
curl https://playsplit-api.vercel.app/health

# Test frontend - open in browser
https://playsplit.vercel.app
```

---

## 📁 Key Files Created/Modified

### **Frontend: vercel.json**
```json
{
  "name": "playsplit-frontend",
  "version": 2,
  "buildCommand": "npm run build",
  "outputDirectory": "build",
  "installCommand": "npm install",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/static/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

### **Backend: vercel.json**
```json
{
  "name": "playsplit-api",
  "version": 2,
  "builds": [
    {
      "src": "api/index.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/api/index.js"
    },
    {
      "src": "/(.*)",
      "dest": "/api/index.js"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  },
  "functions": {
    "api/index.js": {
      "maxDuration": 30
    }
  }
}
```

### **Backend: api/index.js**
- Serverless-compatible Express app
- MongoDB connection pooling
- CORS configured for production
- All routes configured

---

## 🔗 Final URLs

After deployment:
- **Frontend**: https://playsplit.vercel.app
- **Backend**: https://playsplit-api.vercel.app
- **Health Check**: https://playsplit-api.vercel.app/health

---

## ⚡ Update Commands

When you make changes:

```bash
# Backend updates
cd backend
vercel --prod

# Frontend updates  
cd frontend
vercel --prod
```

---

## 🆘 If Something Goes Wrong

```bash
# Check logs
vercel logs [your-deployment-url]

# Check environment variables
vercel env ls

# Remove and re-add environment variable
vercel env rm VARIABLE_NAME
vercel env add VARIABLE_NAME

# Redeploy
vercel --prod
```

That's it! Your PlaySplit app should now be live on Vercel! 🎉
