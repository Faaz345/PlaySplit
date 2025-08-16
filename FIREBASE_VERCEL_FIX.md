# Fix Google Login on Vercel - Complete Guide

## Issue
Google login is failing because:
1. Environment variables are not configured in Vercel
2. Firebase needs your Vercel domain added as authorized domain

## 🔧 Step 1: Configure Environment Variables in Vercel

Go to your Vercel Dashboard:
1. Visit: https://vercel.com/dashboard
2. Click on your `play-split-website` project
3. Go to **Settings** → **Environment Variables**
4. Add the following variables:

### Frontend Environment Variables:
```
REACT_APP_API_URL = /api
REACT_APP_FIREBASE_API_KEY = AIzaSyC5BMMs5TDUYpLgBkn398VRBBO659gmTKU
REACT_APP_FIREBASE_AUTH_DOMAIN = playsplit-694ef.firebaseapp.com  
REACT_APP_FIREBASE_PROJECT_ID = playsplit-694ef
REACT_APP_FIREBASE_STORAGE_BUCKET = playsplit-694ef.firebasestorage.app
REACT_APP_FIREBASE_MESSAGING_SENDER_ID = 628166024927
REACT_APP_FIREBASE_APP_ID = 1:628166024927:web:488a015319ac52c736536a
REACT_APP_RAZORPAY_KEY_ID = rzp_test_R4yHE376UzBKEn
```

### Backend Environment Variables:
```
MONGODB_URI = mongodb+srv://playsplitadmin:tXv40BNlZH6M5eBb@playsplit-cluster.w9tdosf.mongodb.net/playsplit?retryWrites=true&w=majority&appName=PlaySplit-Cluster
JWT_SECRET = 11b7f8e9b8a4c57fbc9c072e74f7e6df99ef6cb542f4c6f5ff8e92d38b4479b92a29cd91e3f0aef1e09840d7cc8fa93d
FIREBASE_PROJECT_ID = playsplit-694ef
FIREBASE_PRIVATE_KEY = "-----BEGIN PRIVATE KEY-----\nYOUR_FIREBASE_PRIVATE_KEY_FROM_SERVICE_ACCOUNT\n-----END PRIVATE KEY-----"
FIREBASE_CLIENT_EMAIL = firebase-adminsdk-xxxxx@playsplit-694ef.iam.gserviceaccount.com
RAZORPAY_KEY_ID = rzp_test_R4yHE376UzBKEn
RAZORPAY_KEY_SECRET = ikTWd3dOGUDr0Zhz3MeIHTf8
```

**Important**: Set each environment variable for **Production**, **Preview**, and **Development** environments.

## 🔥 Step 2: Configure Firebase Console

### 2.1 Add Vercel Domain as Authorized Domain
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your `playsplit-694ef` project
3. Go to **Authentication** → **Settings** → **Authorized domains**
4. Click **Add domain** and add your Vercel domain:
   ```
   play-split-website-db0ny492k-faaz345s-projects.vercel.app
   ```

### 2.2 Verify OAuth Settings
1. In Firebase Console, go to **Authentication** → **Sign-in method**
2. Click on **Google** provider
3. Make sure it's **enabled**
4. Verify the **Authorized redirect URIs** includes your domain

## 🔑 Step 3: Get Firebase Service Account Key

If you need the backend Firebase credentials:

1. Go to Firebase Console → **Project Settings** → **Service accounts**
2. Click **Generate new private key**
3. Download the JSON file
4. Extract the `private_key` and `client_email` values
5. Add them to your Vercel environment variables

## 🚀 Step 4: Redeploy

After configuring environment variables:
1. Go to Vercel Dashboard → Your Project → **Deployments**
2. Click **Redeploy** on the latest deployment
3. Or push a new commit to trigger automatic deployment

## 🧪 Step 5: Test the Login

1. Visit your live site: `https://play-split-website-db0ny492k-faaz345s-projects.vercel.app`
2. Try Google login
3. Check browser console for any errors
4. Check Vercel Function logs in the dashboard

## 🔍 Debugging Steps

If login still fails:

### Check Environment Variables
Visit: `https://your-site.vercel.app/api/auth/profile`
- Should show proper error handling (not internal server errors)

### Check Firebase Logs
1. Go to Firebase Console → **Authentication** → **Users**
2. See if login attempts are being recorded

### Check Vercel Function Logs
1. Go to Vercel Dashboard → Your Project → **Functions**
2. Click on `/api/auth/profile` to see logs
3. Look for authentication errors

## ⚡ Quick Test

Create a simple test endpoint to verify Firebase connection:

```javascript
// Create: api/test/firebase.js
export default async function handler(req, res) {
  res.json({
    firebase_config: {
      project_id: process.env.FIREBASE_PROJECT_ID || 'NOT SET',
      has_private_key: !!process.env.FIREBASE_PRIVATE_KEY,
      has_client_email: !!process.env.FIREBASE_CLIENT_EMAIL,
    },
    frontend_config: {
      api_key: process.env.REACT_APP_FIREBASE_API_KEY || 'NOT SET',
      auth_domain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || 'NOT SET',
    }
  });
}
```

Visit `/api/test/firebase` to verify configuration.

## 📱 Expected Result

After following these steps:
- ✅ Google login button works
- ✅ Firebase authentication popup opens
- ✅ User can successfully sign in
- ✅ User is redirected to dashboard
- ✅ Authentication state persists

## 🆘 Still Having Issues?

Common problems and solutions:

1. **"Firebase: Error (auth/unauthorized-domain)"**
   - Add your Vercel domain to Firebase authorized domains

2. **"Network Error" or "Failed to fetch"**
   - Check CORS settings and environment variables

3. **"Invalid API key"**
   - Verify `REACT_APP_FIREBASE_API_KEY` in Vercel

4. **Backend authentication fails**
   - Check Firebase Admin SDK credentials
   - Verify private key format (newlines as `\n`)

The most likely issue is missing environment variables in Vercel. Follow Step 1 carefully to resolve this!
