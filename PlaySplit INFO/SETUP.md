# PlaySplit Setup Guide 🚀

This guide will walk you through setting up the PlaySplit project on your local machine.

## 📋 Prerequisites

Before starting, ensure you have the following installed:

### **Required Software**
- **Node.js** (v16.0.0 or higher) - [Download](https://nodejs.org/)
- **MongoDB** - Choose one option:
  - **Local MongoDB** - [Download](https://www.mongodb.com/try/download/community)
  - **MongoDB Atlas** (Cloud) - [Sign up](https://www.mongodb.com/atlas)
- **Git** - [Download](https://git-scm.com/)

### **Required Accounts**
- **Firebase Account** - [Console](https://console.firebase.google.com/)
- **Razorpay Account** - [Dashboard](https://dashboard.razorpay.com/) (for payments)

---

## 🗂️ Project Structure Setup

### **1. Navigate to Project Directory**
```bash
cd "C:\Users\faazr\Desktop\PlaySplit Website v3"
```

### **2. Install Backend Dependencies**
```bash
cd backend
npm install
```

### **3. Install Frontend Dependencies**
```bash
cd ../frontend
npm install
```

---

## ⚙️ Backend Configuration

### **1. Create Backend Environment File**
Create a `.env` file in the `backend` directory:

```bash
cd backend
New-Item -ItemType File -Name ".env"
```

### **2. Backend Environment Variables**
Add the following to `backend/.env`:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/playsplit
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/playsplit

# Firebase Configuration
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_PRIVATE_KEY_ID=your-private-key-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your-client-id
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token

# Razorpay Configuration
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret

# Security
JWT_SECRET=your-super-secret-jwt-key-here
ADMIN_SECRET=your-admin-secret-key

# CORS Configuration
FRONTEND_URL=http://localhost:3000

# File Upload Configuration
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
```

### **3. Create Uploads Directory**
```bash
mkdir uploads
mkdir uploads/profiles
```

---

## 🌐 Frontend Configuration

### **1. Create Frontend Environment File**
Create a `.env` file in the `frontend` directory:

```bash
cd ../frontend
New-Item -ItemType File -Name ".env"
```

### **2. Frontend Environment Variables**
Add the following to `frontend/.env`:

```env
# API Configuration
REACT_APP_API_BASE_URL=http://localhost:5000

# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=your-firebase-api-key
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-firebase-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789012
REACT_APP_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
REACT_APP_FIREBASE_MEASUREMENT_ID=G-ABCDEFGHIJ

# Razorpay Configuration
REACT_APP_RAZORPAY_KEY_ID=rzp_test_your_key_id

# App Configuration
REACT_APP_NAME=PlaySplit
REACT_APP_VERSION=3.0
REACT_APP_ENVIRONMENT=development

# Feature Flags
REACT_APP_ENABLE_PAYMENTS=true
REACT_APP_ENABLE_ADMIN=true
REACT_APP_ENABLE_NOTIFICATIONS=true
```

---

## 🔥 Firebase Setup

### **1. Create Firebase Project**
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name: `playsplit-v3`
4. Enable Google Analytics (optional)
5. Create project

### **2. Enable Authentication**
1. In Firebase Console, go to **Authentication** → **Sign-in method**
2. Enable **Email/Password**
3. Enable **Google** (optional)

### **3. Create Web App**
1. In Project Overview, click **Web** icon (`</>`)
2. Register app: `PlaySplit Web`
3. Copy Firebase config object

### **4. Generate Service Account Key**
1. Go to **Project Settings** → **Service accounts**
2. Click **Generate new private key**
3. Download JSON file
4. Extract values for backend `.env` file

### **5. Set Up Firestore Database**
1. Go to **Firestore Database**
2. Click **Create database**
3. Choose **Start in test mode**
4. Select location (closest to your users)

---

## 💳 Razorpay Setup

### **1. Create Razorpay Account**
1. Sign up at [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Complete KYC verification

### **2. Get API Keys**
1. Go to **Settings** → **API Keys**
2. Download Test Keys
3. Copy **Key Id** and **Key Secret**
4. Add to environment files

### **3. Configure Webhooks (Optional)**
1. Go to **Settings** → **Webhooks**
2. Add webhook URL: `http://localhost:5000/api/payments/webhook`
3. Select events: `payment.captured`, `payment.failed`

---

## 🗄️ Database Setup

### **Option A: Local MongoDB**

#### **1. Install MongoDB**
1. Download MongoDB Community Server
2. Install with default settings
3. Start MongoDB service

#### **2. Create Database**
```bash
# Connect to MongoDB
mongosh

# Create database
use playsplit

# Create initial collections (optional)
db.createCollection("users")
db.createCollection("matches")
db.createCollection("payments")

# Exit MongoDB shell
exit
```

### **Option B: MongoDB Atlas (Cloud)**

#### **1. Create Cluster**
1. Sign up at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create free cluster
3. Choose region closest to you
4. Wait for cluster creation (~3 minutes)

#### **2. Configure Access**
1. **Database Access**: Create user with read/write permissions
2. **Network Access**: Add your IP address (or 0.0.0.0/0 for development)
3. **Connect**: Get connection string

#### **3. Update Connection String**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/playsplit?retryWrites=true&w=majority
```

---

## 🚀 Running the Application

### **1. Start Backend Server**
```bash
# Terminal 1
cd "C:\Users\faazr\Desktop\PlaySplit Website v3\backend"
npm run dev
```

Expected output:
```
🚀 Server running on port 5000
🔥 Connected to MongoDB
⚡ Development server started
```

### **2. Start Frontend Server**
```bash
# Terminal 2 (new terminal)
cd "C:\Users\faazr\Desktop\PlaySplit Website v3\frontend"
npm start
```

Expected output:
```
webpack compiled successfully
Local:            http://localhost:3000
On Your Network:  http://192.168.1.x:3000
```

### **3. Access Application**
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Admin Dashboard**: http://localhost:3000/admin

---

## 👤 Admin Account Setup

### **1. Create First Admin User**

#### **Method A: Using MongoDB Direct**
```javascript
// Connect to MongoDB and run this script
use playsplit

db.users.insertOne({
  firebaseUid: "admin-firebase-uid", // Get from Firebase Auth
  name: "Admin User",
  email: "admin@playsplit.com",
  role: "admin",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

#### **Method B: Register and Update**
1. Register normal account at http://localhost:3000/register
2. Update role in MongoDB:
```javascript
db.users.updateOne(
  { email: "your-email@example.com" },
  { $set: { role: "admin" } }
)
```

---

## 🧪 Testing the Setup

### **1. Test Backend API**
```bash
# Test server health
curl http://localhost:5000/api/health

# Expected response:
# {"status":"OK","message":"Server is running"}
```

### **2. Test Frontend**
1. Open http://localhost:3000
2. Register new account
3. Create a test match
4. Check admin dashboard at /admin

### **3. Test Database Connection**
Check MongoDB logs for successful connections:
```bash
# Backend terminal should show:
🔥 Connected to MongoDB successfully
```

### **4. Test Payment Integration (Optional)**
1. Join a match with cost
2. Use Razorpay test card: `4111 1111 1111 1111`
3. Any CVV, future expiry date

---

## 🐛 Troubleshooting

### **Common Issues**

#### **Port Already in Use**
```bash
# Kill process on port 3000 or 5000
npx kill-port 3000
npx kill-port 5000
```

#### **MongoDB Connection Failed**
```bash
# Check MongoDB is running
mongosh
# or
net start MongoDB
```

#### **Firebase Authentication Error**
- Verify Firebase config in frontend `.env`
- Check Firebase project settings
- Ensure authentication is enabled

#### **Payment Integration Issues**
- Verify Razorpay keys are correct
- Check test/live mode consistency
- Ensure webhook URLs are accessible

#### **Module Not Found Errors**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### **Environment Variables Not Loading**
- Restart development servers after changing `.env`
- Check file names are exactly `.env`
- Verify no spaces around `=` in env files

### **CORS Errors**
- Verify `FRONTEND_URL` in backend `.env`
- Check firewall/antivirus blocking ports
- Ensure both servers are running

---

## 📝 Development Tips

### **Recommended Development Workflow**
1. Start MongoDB first (if local)
2. Start backend server
3. Start frontend server
4. Open browser to http://localhost:3000

### **Code Editor Setup**
Recommended VS Code extensions:
- ES7+ React/Redux/React-Native snippets
- Tailwind CSS IntelliSense
- MongoDB for VS Code
- Thunder Client (API testing)

### **Hot Reload**
Both frontend and backend support hot reload:
- Frontend: Changes reflect immediately
- Backend: Automatically restarts on file changes

---

## 🔐 Security Considerations

### **Development Environment**
- Never commit `.env` files to git
- Use strong JWT secrets
- Keep Firebase service account keys secure

### **Production Preparation**
- Use environment-specific configs
- Enable Firebase security rules
- Set up proper CORS origins
- Use production Razorpay keys

---

## ✅ Setup Completion Checklist

- [ ] Node.js installed and working
- [ ] MongoDB connected (local or Atlas)
- [ ] Firebase project created and configured
- [ ] Razorpay account set up
- [ ] Backend `.env` file configured
- [ ] Frontend `.env` file configured
- [ ] Backend server starts without errors
- [ ] Frontend loads at http://localhost:3000
- [ ] Database connection successful
- [ ] User registration working
- [ ] Admin account created and accessible
- [ ] Match creation and joining functional
- [ ] Payment flow tested (optional)

---

**🎉 Congratulations! Your PlaySplit development environment is ready!**

For any issues during setup, check the troubleshooting section or refer to the official documentation of the respective services.
