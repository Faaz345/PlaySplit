# PlaySplit Command Reference 📜

This document provides a comprehensive list of all commands used in the PlaySplit project.

## 🚀 Development Commands

### **Project Setup Commands**
```bash
# Navigate to project directory
cd "C:\Users\faazr\Desktop\PlaySplit Website v3"

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies  
cd ../frontend
npm install

# Create environment files (Windows PowerShell)
New-Item -ItemType File -Name ".env"

# Create directories
mkdir uploads
mkdir "uploads/profiles"
```

### **Development Server Commands**
```bash
# Start backend development server
cd backend
npm run dev
# Alternative: npm start

# Start frontend development server
cd frontend  
npm start
# Alternative: npm run dev

# Start both servers concurrently (if configured)
npm run dev:full

# Build frontend for production
npm run build

# Test production build locally
npm run serve
```

### **Database Commands**

#### **MongoDB Local**
```bash
# Start MongoDB service (Windows)
net start MongoDB

# Stop MongoDB service (Windows)  
net stop MongoDB

# Connect to MongoDB shell
mongosh

# Connect to specific database
mongosh playsplit

# MongoDB shell commands
use playsplit                    # Switch to database
show collections                 # List collections
db.users.find()                 # View all users
db.matches.find()               # View all matches
db.users.countDocuments()       # Count users
db.matches.deleteMany({})       # Clear matches (BE CAREFUL!)

# Create admin user
db.users.insertOne({
  firebaseUid: "your-firebase-uid",
  name: "Admin User", 
  email: "admin@playsplit.com",
  role: "admin",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})

# Update user role to admin
db.users.updateOne(
  { email: "user@example.com" },
  { $set: { role: "admin" } }
)

# Find users by role
db.users.find({ role: "admin" })

# Exit MongoDB shell
exit
```

#### **MongoDB Atlas**
```bash
# Connect to Atlas cluster
mongosh "mongodb+srv://cluster.mongodb.net/playsplit" --username <username>

# Import data to Atlas
mongoimport --uri="mongodb+srv://username:password@cluster.mongodb.net/playsplit" --collection=users --file=users.json

# Export data from Atlas  
mongoexport --uri="mongodb+srv://username:password@cluster.mongodb.net/playsplit" --collection=users --out=users.json
```

---

## 🔧 Package Management Commands

### **Dependency Management**
```bash
# Install new package (backend)
cd backend
npm install package-name
npm install --save package-name           # Save to dependencies
npm install --save-dev package-name      # Save to devDependencies

# Install new package (frontend)
cd frontend  
npm install package-name

# Update packages
npm update
npm audit fix                            # Fix security vulnerabilities

# Remove package
npm uninstall package-name

# Clean install (remove node_modules and reinstall)
rm -rf node_modules package-lock.json    # Linux/Mac
rmdir /s node_modules & del package-lock.json  # Windows
npm install

# View installed packages
npm list
npm list --depth=0                       # Top level only
npm outdated                            # Check for updates
```

### **Package Scripts**
```bash
# Backend package.json scripts
npm start                               # Start production server
npm run dev                            # Start development server with nodemon
npm test                               # Run tests
npm run build                          # Build for production

# Frontend package.json scripts  
npm start                              # Start development server
npm run build                          # Build for production
npm test                               # Run tests
npm run eject                          # Eject from Create React App
```

---

## 🌐 API Testing Commands

### **cURL Commands**
```bash
# Test server health
curl http://localhost:5000/api/health

# Test authentication (replace TOKEN with actual JWT)
curl -H "Authorization: Bearer TOKEN" http://localhost:5000/api/auth/me

# Get all matches
curl http://localhost:5000/api/matches

# Get specific match
curl http://localhost:5000/api/matches/MATCH_ID

# Create new match (POST request)
curl -X POST http://localhost:5000/api/matches \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "title": "Evening Football",
    "location": "Central Park",
    "dateTime": "2023-12-25T18:00:00.000Z",
    "maxPlayers": 10,
    "costPerPlayer": 100
  }'

# Join a match
curl -X POST http://localhost:5000/api/matches/MATCH_ID/join \
  -H "Authorization: Bearer TOKEN"

# Admin endpoints (requires admin token)
curl -H "Authorization: Bearer ADMIN_TOKEN" http://localhost:5000/api/admin/users
curl -H "Authorization: Bearer ADMIN_TOKEN" http://localhost:5000/api/admin/matches
```

### **PowerShell Web Requests**
```powershell
# Test server health
Invoke-RestMethod -Uri "http://localhost:5000/api/health" -Method Get

# Test with authentication
$headers = @{ "Authorization" = "Bearer YOUR_TOKEN" }
Invoke-RestMethod -Uri "http://localhost:5000/api/auth/me" -Headers $headers -Method Get

# POST request to create match
$body = @{
  title = "Evening Football"
  location = "Central Park" 
  dateTime = "2023-12-25T18:00:00.000Z"
  maxPlayers = 10
  costPerPlayer = 100
} | ConvertTo-Json

$headers = @{
  "Content-Type" = "application/json"
  "Authorization" = "Bearer YOUR_TOKEN"
}

Invoke-RestMethod -Uri "http://localhost:5000/api/matches" -Method Post -Body $body -Headers $headers
```

---

## 🔥 Firebase Commands

### **Firebase CLI Commands**
```bash
# Install Firebase CLI globally
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase in project
firebase init

# Deploy to Firebase Hosting
firebase deploy

# Deploy only hosting
firebase deploy --only hosting

# Deploy only functions
firebase deploy --only functions

# Serve locally
firebase serve

# View Firebase projects
firebase projects:list

# Set active project
firebase use project-id

# Generate service account key
firebase service-accounts:create-key service-account-key.json
```

### **Firebase Auth Testing**
```javascript
// Test Firebase auth in browser console
import { auth } from './firebase-config';
import { signInWithEmailAndPassword } from 'firebase/auth';

// Sign in user
signInWithEmailAndPassword(auth, 'user@example.com', 'password')
  .then((userCredential) => {
    console.log('User signed in:', userCredential.user);
    return userCredential.user.getIdToken();
  })
  .then((token) => {
    console.log('ID Token:', token);
  });
```

---

## 💳 Payment Testing Commands

### **Razorpay Test Data**
```bash
# Test card numbers (use in payment forms)
Card Number: 4111 1111 1111 1111
CVV: Any 3 digits
Expiry: Any future date
Name: Any name

# Test UPI ID
success@razorpay
failure@razorpay

# Test wallet numbers  
Phone: 9999999999
OTP: Any 6 digits
```

### **Payment Webhook Testing**
```bash
# Install ngrok for webhook testing
npm install -g ngrok

# Expose local server to internet
ngrok http 5000

# Use the ngrok URL for Razorpay webhooks
# Example: https://abc123.ngrok.io/api/payments/webhook
```

---

## 🛠️ Build and Deployment Commands

### **Production Build**
```bash
# Build frontend
cd frontend
npm run build

# Build backend (if using TypeScript)
cd backend
npm run build

# Serve production build locally
npx serve -s build -l 3000

# Test production build
npm run serve
```

### **Environment Management**
```bash
# Copy environment file templates
cp .env.example .env                    # Linux/Mac
copy .env.example .env                  # Windows

# Generate secure random keys for environment
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Load environment variables in terminal session (Windows)
$env:NODE_ENV="production"
$env:PORT="5000"

# Load environment variables (Linux/Mac)
export NODE_ENV=production
export PORT=5000
```

---

## 🧪 Testing Commands

### **Running Tests**
```bash
# Run frontend tests
cd frontend
npm test                               # Interactive watch mode
npm run test:ci                        # Single run for CI
npm run test:coverage                  # With coverage report

# Run backend tests
cd backend
npm test                              # Run all tests
npm run test:unit                     # Unit tests only
npm run test:integration              # Integration tests only
npm run test:watch                    # Watch mode
```

### **Test Database Commands**
```bash
# Create test database
mongosh
use playsplit_test

# Run tests with test database
NODE_ENV=test npm test

# Clear test database after tests
db.dropDatabase()
```

---

## 🔍 Debugging Commands

### **Backend Debugging**
```bash
# Start with Node.js debugger
node --inspect server.js

# Start with debug logs
DEBUG=* npm run dev
DEBUG=app:* npm run dev                # App-specific logs only

# Check running processes
netstat -ano | findstr :5000          # Windows
lsof -i :5000                         # Linux/Mac

# Kill process by port
npx kill-port 5000
taskkill /PID 1234 /F                 # Windows (replace 1234 with actual PID)
kill -9 1234                          # Linux/Mac
```

### **Frontend Debugging**
```bash
# Start with source maps
GENERATE_SOURCEMAP=true npm start

# Analyze bundle size
npm run build
npx serve -s build
# Then open browser dev tools → Network tab

# Check for unused dependencies
npx depcheck

# Audit bundle size
npx webpack-bundle-analyzer build/static/js/*.js
```

---

## 📊 Monitoring Commands

### **Performance Monitoring**
```bash
# Monitor backend process
top                                   # Linux/Mac
tasklist | findstr node              # Windows

# Check memory usage
ps aux | grep node                   # Linux/Mac
wmic process where name="node.exe" get ProcessId,WorkingSetSize  # Windows

# Monitor file changes
# Backend already uses nodemon for auto-restart
# Frontend uses React dev server hot reload

# Check disk usage
du -sh node_modules                  # Linux/Mac  
dir node_modules                     # Windows

# Check network connections
netstat -an | findstr :3000         # Windows
netstat -an | grep :3000            # Linux/Mac
```

---

## 🔒 Security Commands

### **Security Auditing**
```bash
# Audit npm packages for vulnerabilities
npm audit
npm audit fix                        # Auto-fix issues
npm audit fix --force               # Force fixes (may break things)

# Check for outdated packages
npm outdated

# Update packages
npm update
npm update package-name

# Check for license issues
npx license-checker

# Scan for hardcoded secrets (install git-secrets first)
git secrets --scan
```

---

## 📝 Git Commands

### **Version Control**
```bash
# Initialize repository
git init

# Add files to staging
git add .
git add filename

# Commit changes
git commit -m "Add new feature"
git commit -am "Update existing feature"  # Add and commit

# Push changes
git push origin main
git push origin feature-branch

# Pull latest changes
git pull origin main

# Create and switch to new branch
git checkout -b feature/new-feature
git switch -c feature/new-feature       # New syntax

# Merge branches
git checkout main
git merge feature/new-feature

# View status and logs
git status
git log --oneline
git log --graph --oneline --all

# Undo changes
git checkout -- filename               # Discard changes
git reset HEAD~1                       # Undo last commit
git revert commit-hash                 # Revert specific commit
```

---

## 🧹 Maintenance Commands

### **Cleanup Commands**
```bash
# Clear npm cache
npm cache clean --force

# Remove node_modules and reinstall
rm -rf node_modules package-lock.json  # Linux/Mac
rmdir /s node_modules                  # Windows
del package-lock.json                 # Windows
npm install

# Clear React build cache
rm -rf build                          # Linux/Mac
rmdir /s build                        # Windows

# Clear MongoDB logs (if local)
# Location varies by OS, typically in MongoDB data directory

# Clear uploaded files (BE CAREFUL!)
rm -rf uploads/*                      # Linux/Mac
del uploads\*                         # Windows

# Clear browser cache and localStorage
# Open Developer Tools → Application → Storage → Clear All
```

---

## 📋 Quick Command Cheat Sheet

### **Daily Development Commands**
```bash
# Start development environment (run in separate terminals)
cd backend && npm run dev              # Terminal 1
cd frontend && npm start               # Terminal 2

# Quick test API
curl http://localhost:5000/api/health

# Check running services  
netstat -ano | findstr :3000          # Frontend
netstat -ano | findstr :5000          # Backend
netstat -ano | findstr :27017         # MongoDB

# Quick MongoDB check
mongosh playsplit
db.users.countDocuments()
db.matches.countDocuments()
exit

# Restart everything after changes
# Ctrl+C in both terminals, then re-run start commands
```

### **Emergency Commands**
```bash
# Kill all Node processes (if stuck)
taskkill /F /IM node.exe              # Windows
killall node                          # Linux/Mac

# Reset project (nuclear option)
git stash                             # Save current work
git checkout main                     # Switch to main branch
git pull origin main                  # Get latest code
rm -rf node_modules package-lock.json # Clear dependencies
npm install                           # Reinstall
```

---

**💡 Pro Tips:**
- Always run commands from the correct directory (frontend/ or backend/)
- Keep terminals open for both frontend and backend during development
- Use `Ctrl+C` to stop running servers
- Check port availability before starting servers
- Use environment variables for sensitive data
- Regularly backup your database before major changes

**🆘 Need Help?**
If any command fails, check:
1. Current working directory
2. Node.js and npm versions
3. Environment variables are set
4. Required services (MongoDB) are running
5. Internet connection for package installations
