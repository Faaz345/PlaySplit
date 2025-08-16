# Vercel Deployment Fix - Frontend Only

## Issue
Your site is showing a 404 error because the Vercel configuration was trying to deploy both frontend and backend together, which caused routing conflicts.

## Solution
Deploy **frontend only** to Vercel, and backend separately to Railway.

## Steps to Fix

### 1. Delete Current Vercel Deployment
1. Go to your Vercel dashboard
2. Delete the current project that's showing the 404 error

### 2. Deploy Frontend Only
```bash
# Option A: Deploy from frontend folder
cd frontend
npx vercel --prod

# Option B: Deploy entire repo but configure for frontend only
cd "C:\Users\faazr\Desktop\PlaySplit Website v3"
npx vercel --prod
```

### 3. Configure Environment Variables in Vercel
In Vercel Dashboard → Your Project → Settings → Environment Variables:

```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=playsplit-694ef.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=playsplit-694ef
REACT_APP_FIREBASE_STORAGE_BUCKET=playsplit-694ef.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
REACT_APP_FIREBASE_APP_ID=your_firebase_app_id
REACT_APP_RAZORPAY_KEY_ID=rzp_test_R4yHE376UzBKEn
```

**Note**: For now, use `http://localhost:5000` for API_URL. Once you deploy your backend to Railway, update this to your Railway URL.

### 4. Deploy Backend Separately to Railway
1. Go to https://railway.app
2. Create a new project
3. Connect your GitHub repository
4. Select **only the `backend` folder**
5. Configure environment variables as described in `DEPLOYMENT_GUIDE.md`

### 5. Update Frontend API URL
Once your backend is deployed to Railway:
1. Get your Railway backend URL (e.g., `https://your-backend.railway.app`)
2. In Vercel dashboard, update `REACT_APP_API_URL` to this URL
3. Redeploy your frontend

## Why This Approach?

✅ **Vercel is perfect for React frontends**
✅ **Railway is better for Node.js backends**
✅ **Separating them avoids configuration conflicts**
✅ **Each service is optimized for its purpose**

## Expected Result
- Frontend: `https://your-project.vercel.app` ✅
- Backend: `https://your-project.railway.app` ✅

Your PlaySplit app should now work correctly!

## Files Changed
- ✅ Root `vercel.json` - Updated for frontend-only deployment
- ✅ `frontend/vercel.json` - Simplified configuration
- ✅ Removed conflicting full-stack configuration
