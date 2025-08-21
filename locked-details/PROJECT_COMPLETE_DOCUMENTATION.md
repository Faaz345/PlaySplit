# PlaySplit Website v3 - Complete Project Documentation

## 🏆 Project Overview

**PlaySplit** is a comprehensive football match organization platform that allows users to create, join, and manage football matches with integrated payment processing and real-time updates.

**Version**: 3.0  
**Status**: Fully Functional  
**Last Updated**: August 2025  
**Project Type**: Full-stack Web Application  

## 🏗️ Complete Tech Stack

### Frontend Architecture
- **Framework**: React.js 18+ (Function Components + Hooks)
- **Language**: JavaScript ES6+ with JSX
- **Bundler**: Create React App (Webpack)
- **Routing**: React Router v6 with lazy loading
- **State Management**: React Context API + Hooks
- **Styling**: Tailwind CSS + Custom CSS
- **Animations**: Framer Motion
- **Icons**: React Icons (Font Awesome)
- **Notifications**: React Hot Toast
- **SEO**: React Helmet Async
- **HTTP Client**: Axios with interceptors

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: JavaScript (CommonJS)
- **Database**: MongoDB Atlas (Cloud NoSQL)
- **ODM**: Mongoose v7+
- **Architecture**: RESTful API with MVC pattern
- **Validation**: Express-validator
- **Real-time**: Socket.io
- **Dev Tool**: Nodemon for auto-restart

### Authentication System
- **Provider**: Firebase Authentication
- **Method**: Google OAuth 2.0
- **Token Type**: Firebase ID Tokens (JWT)
- **Flow**: Frontend (Firebase) → Backend (Token Verification)
- **Authorization**: Role-based access (user/admin)

### Payment Integration
- **Gateway**: Razorpay
- **Features**: 
  - Payment links generation
  - Webhook processing
  - UPI/Card support
  - Refunds
  - Cash payment marking

### Database Schema

#### Users Collection
```javascript
{
  _id: ObjectId,
  firebaseUid: String (unique),
  email: String (unique),
  name: String,
  phone: String,
  profilePicture: String,
  role: String (enum: ['player', 'admin']),
  isActive: Boolean,
  stats: {
    matchesPlayed: Number,
    matchesOrganized: Number,
    totalPaid: Number,
    averageRating: Number
  },
  preferences: {
    notifications: { email: Boolean, push: Boolean },
    preferredPaymentMethod: String
  },
  createdAt: Date,
  updatedAt: Date
}
```

#### Matches Collection
```javascript
{
  _id: ObjectId,
  matchId: String (unique, auto-generated),
  title: String,
  description: String,
  organizer: ObjectId (ref: User),
  venue: {
    name: String,
    address: String,
    coordinates: { lat: Number, lng: Number }
  },
  dateTime: Date,
  duration: Number, // minutes
  maxPlayers: Number,
  turfType: String (enum: ['full', 'half', '7v7', '5v5']),
  totalCost: Number,
  costPerPlayer: Number,
  status: String (enum: ['draft', 'open', 'started', 'completed', 'cancelled', 'pending-details']),
  players: [{
    user: ObjectId (ref: User),
    status: String (enum: ['joined', 'left']),
    joinedAt: Date,
    paymentStatus: String (enum: ['pending', 'paid', 'failed']),
    amountToPay: Number,
    paymentDetails: {
      method: String,
      transactionId: String,
      paidAt: Date
    }
  }],
  isQuickMatch: Boolean,
  quickMatchData: {
    actualEndTime: Date,
    actualDuration: Number
  },
  detailsCompletedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

#### Payments Collection
```javascript
{
  _id: ObjectId,
  paymentId: String (unique),
  match: ObjectId (ref: Match),
  user: ObjectId (ref: User),
  amount: Number,
  method: String (enum: ['upi', 'card', 'cash']),
  status: String (enum: ['created', 'pending', 'paid', 'failed', 'refunded']),
  razorpayOrderId: String,
  razorpayPaymentId: String,
  metadata: {
    userAgent: String,
    ipAddress: String,
    paymentLink: String,
    failureReason: String,
    refundId: String,
    markedBy: ObjectId (ref: User),
    notes: String
  },
  createdAt: Date,
  updatedAt: Date
}
```

## 🚀 Current Features (Fully Implemented)

### User Authentication
- ✅ Google OAuth registration/login via Firebase
- ✅ JWT token-based session management
- ✅ Protected route middleware
- ✅ User profile management
- ✅ Role-based access control (user/admin)

### Match Management
- ✅ Create regular matches (venue, time, cost, etc.)
- ✅ Create quick matches (minimal details, admin completes later)
- ✅ Join/leave matches
- ✅ Real-time player updates via Socket.io
- ✅ Match status management (open → started → completed)
- ✅ Automatic cost-per-player calculation
- ✅ Match history and filtering

### Payment Processing
- ✅ Razorpay integration for online payments
- ✅ Payment link generation
- ✅ Webhook handling for payment events
- ✅ Payment status tracking
- ✅ Cash payment marking (admin only)
- ✅ Refund processing
- ✅ Payment history and analytics

### Admin Dashboard
- ✅ User management (activate/deactivate, role changes)
- ✅ Match management (view all, cancel, delete)
- ✅ Payment oversight and manual cash marking
- ✅ Real-time analytics dashboard
- ✅ System statistics and insights

### User Dashboard
- ✅ Personal match history (played/organized)
- ✅ Payment history and totals
- ✅ Recent activity feed
- ✅ Quick actions (create match, view matches, payments)

### Real-time Features
- ✅ Live match updates (player join/leave)
- ✅ Payment completion notifications
- ✅ Match status change alerts
- ✅ Admin real-time dashboard updates

### UI/UX Features
- ✅ Responsive design (mobile-first)
- ✅ Football-themed design with grass gradients
- ✅ Smooth animations and transitions
- ✅ Toast notifications for user feedback
- ✅ Loading states and error boundaries
- ✅ SEO optimization with React Helmet

## 📁 Project Structure

```
PlaySplit Website v3/
├── frontend/                           # React.js Application
│   ├── public/
│   │   ├── index.html
│   │   ├── manifest.json
│   │   └── favicon.ico
│   ├── src/
│   │   ├── components/                 # Reusable UI Components
│   │   │   ├── auth/
│   │   │   │   └── ProtectedRoute.jsx  # Route protection
│   │   │   ├── layout/
│   │   │   │   └── Navbar.jsx          # Navigation component
│   │   │   └── ui/
│   │   │       ├── LoadingSpinner.jsx  # Loading animations
│   │   │       ├── ErrorBoundary.jsx   # Error handling
│   │   │       └── FloatingElements.jsx # Background animations
│   │   ├── config/
│   │   │   ├── api.js                  # Axios configuration + endpoints
│   │   │   └── firebase.js             # Firebase initialization
│   │   ├── contexts/
│   │   │   └── AuthContext.js          # Authentication state management
│   │   ├── pages/                      # Route Components
│   │   │   ├── admin/
│   │   │   │   └── AdminDashboard.jsx  # Complete admin interface
│   │   │   ├── auth/
│   │   │   │   ├── LoginPage.jsx       # User login
│   │   │   │   └── RegisterPage.jsx    # User registration
│   │   │   ├── CreateMatchPage.jsx     # Match creation form
│   │   │   ├── DashboardPage.jsx       # User dashboard
│   │   │   ├── HomePage.jsx            # Landing page
│   │   │   ├── MatchDetailPage.jsx     # Individual match view
│   │   │   ├── MatchesPage.jsx         # Match listing
│   │   │   ├── NotFoundPage.jsx        # 404 page
│   │   │   ├── PaymentsPage.jsx        # Payment history
│   │   │   └── ProfilePage.jsx         # User profile
│   │   ├── styles/
│   │   │   └── index.css               # Global styles + Tailwind
│   │   ├── App.js                      # Main app component
│   │   └── index.js                    # React DOM render
│   ├── package.json                    # Frontend dependencies
│   └── tailwind.config.js              # Tailwind configuration
│
├── backend/                            # Node.js API Server
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js             # MongoDB connection
│   │   │   ├── firebase-admin.js       # Firebase admin SDK
│   │   │   └── razorpay.js             # Payment gateway config
│   │   ├── middleware/
│   │   │   ├── auth.js                 # Authentication middleware
│   │   │   ├── cors.js                 # CORS configuration
│   │   │   ├── errorHandler.js         # Global error handling
│   │   │   └── rateLimiter.js          # API rate limiting
│   │   ├── models/
│   │   │   ├── Match.js                # Match schema & methods
│   │   │   ├── Payment.js              # Payment schema & methods
│   │   │   └── User.js                 # User schema & methods
│   │   ├── routes/
│   │   │   ├── admin.js                # Admin-only endpoints
│   │   │   ├── auth.js                 # Authentication endpoints
│   │   │   ├── matches.js              # Match CRUD operations
│   │   │   ├── payments.js             # Payment processing
│   │   │   └── users.js                # User data endpoints
│   │   └── utils/
│   │       ├── helpers.js              # Utility functions
│   │       └── validators.js           # Custom validation rules
│   ├── server.js                       # Express server entry point
│   ├── package.json                    # Backend dependencies
│   └── .env                           # Environment variables
│
└── locked-details/                     # Project Documentation
    └── PROJECT_COMPLETE_DOCUMENTATION.md # This file
```

## 🔗 API Endpoints (Complete List)

### Authentication Routes (`/api/auth`)
- `POST /register` - User registration with Firebase
- `POST /login` - User login with Firebase token
- `GET /profile` - Get current user profile
- `PUT /profile` - Update user profile
- `DELETE /account` - Delete user account

### User Routes (`/api/users`)
- `GET /matches` - Get user's match history (with pagination)
- `GET /payments` - Get user's payment history (with pagination)
- `GET /stats` - Get user statistics
- `GET /search` - Search users by name/email
- `GET /notifications` - Get user notifications
- `GET /:userId/public` - Get public user profile

### Match Routes (`/api/matches`)
- `GET /` - Get all matches (with filters: status, includePast)
- `POST /` - Create new match (regular or quick)
- `GET /:matchId` - Get specific match details
- `PUT /:matchId` - Update match (organizer only)
- `DELETE /:matchId` - Cancel match (organizer only)
- `POST /:matchId/join` - Join a match
- `POST /:matchId/leave` - Leave a match
- `POST /:matchId/start` - Start match (organizer only)
- `POST /:matchId/complete` - Complete match (organizer only)
- `POST /:matchId/complete-details` - Complete quick match details

### Payment Routes (`/api/payments`)
- `GET /` - Payment system info
- `POST /create-payment-link` - Generate Razorpay payment link
- `POST /verify` - Verify payment signature
- `POST /webhook` - Handle Razorpay webhooks
- `GET /webhook/test` - Test webhook connectivity
- `POST /mark-cash-payment` - Mark cash payment (admin only)
- `GET /match/:matchId` - Get payments for specific match
- `GET /user` - Get user payment history
- `POST /refund` - Initiate payment refund (admin only)

### Admin Routes (`/api/admin`)
- `GET /users` - Get all users (with filters)
- `PUT /users/:id` - Update user (role, status)
- `GET /matches` - Get all matches (admin view)
- `DELETE /matches/:id` - Delete match
- `GET /payments` - Get all payments
- `GET /analytics` - Get system analytics
- `GET /dashboard` - Get admin dashboard data

## 🔧 Environment Variables

### Backend (.env)
```env
# Server Configuration
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

# Database
MONGODB_URI=mongodb+srv://[credentials]@cluster0.mongodb.net/playsplit

# Firebase Admin SDK
FIREBASE_TYPE=service_account
FIREBASE_PROJECT_ID=playsplit-[project-id]
FIREBASE_PRIVATE_KEY_ID=[key-id]
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n[key]\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-[id]@playsplit-[project-id].iam.gserviceaccount.com
FIREBASE_CLIENT_ID=[client-id]
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
FIREBASE_AUTH_PROVIDER_CERT_URL=https://www.googleapis.com/oauth2/v1/certs
FIREBASE_CLIENT_CERT_URL=https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-[id]%40playsplit-[project-id].iam.gserviceaccount.com

# Razorpay
RAZORPAY_KEY_ID=[key-id]
RAZORPAY_KEY_SECRET=[secret]
RAZORPAY_WEBHOOK_SECRET=[webhook-secret]

# JWT
JWT_SECRET=[jwt-secret-key]
JWT_EXPIRE=7d
```

### Frontend (.env)
```env
# API Configuration
REACT_APP_API_URL=http://localhost:5000

# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=[api-key]
REACT_APP_FIREBASE_AUTH_DOMAIN=playsplit-[project-id].firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=playsplit-[project-id]
REACT_APP_FIREBASE_STORAGE_BUCKET=playsplit-[project-id].appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=[sender-id]
REACT_APP_FIREBASE_APP_ID=[app-id]
REACT_APP_FIREBASE_MEASUREMENT_ID=[measurement-id]
```

## 🚀 Development Setup Commands

### First-time Setup
```bash
# Clone/Navigate to project
cd "PlaySplit Website v3"

# Setup Backend
cd backend
npm install
# Configure .env file with your credentials
npm run dev  # Starts on http://localhost:5000

# Setup Frontend (new terminal)
cd ../frontend
npm install
npm start    # Starts on http://localhost:3000
```

### Daily Development
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm start
```

## 🔍 Testing Credentials & Flow

### Test User Flow
1. Visit http://localhost:3000
2. Click "Login" → "Sign in with Google"
3. Use your Google account to register/login
4. Navigate to Dashboard to see your matches/payments
5. Create a match via "Create Match" button
6. Join matches, make payments, etc.

### Admin Access
1. Login as regular user first
2. Admin needs to manually set user role to 'admin' in database
3. Visit http://localhost:3000/admin for admin dashboard

## 🎯 Key Integration Points

### Firebase Authentication Flow
1. Frontend: Firebase SDK handles Google OAuth
2. Frontend: Gets Firebase ID token
3. Frontend: Sends token to backend via Axios interceptor
4. Backend: Verifies token with Firebase Admin SDK
5. Backend: Creates/updates user in MongoDB
6. Backend: Returns user data or processes request

### Payment Processing Flow
1. User joins match
2. Match organizer starts match
3. Backend generates Razorpay payment link
4. User completes payment on Razorpay
5. Razorpay sends webhook to backend
6. Backend updates payment/match status
7. Socket.io notifies all players

### Real-time Updates via Socket.io
- Player joins/leaves match → Broadcast to match room
- Payment completed → Notify match participants
- Match status changes → Update all relevant users
- Admin actions → Real-time dashboard updates

## 🐛 Common Issues & Solutions

### Build Errors
- **JSX Syntax**: Ensure all JSX tags are properly closed
- **Import Paths**: Use relative paths consistently
- **Missing Dependencies**: Run `npm install` in both frontend/backend

### API Errors
- **CORS Issues**: Backend CORS middleware handles localhost:3000
- **Authentication**: Check Firebase token in browser dev tools
- **Rate Limiting**: Implemented to prevent API abuse
- **Validation**: Backend validates all inputs with express-validator

### Database Issues
- **Connection**: Check MongoDB Atlas connection string
- **Schema**: Use Mongoose validation for data integrity
- **Indexes**: MongoDB indexes on frequently queried fields

## 🔮 Future Enhancement Ideas

### Immediate Improvements
- [ ] Email notifications for match updates
- [ ] Push notifications via Firebase Cloud Messaging
- [ ] Match reminders and scheduling
- [ ] Player rating and review system
- [ ] Match photos and highlights
- [ ] Tournament mode with brackets

### Advanced Features
- [ ] Mobile app with React Native
- [ ] Multi-location support with maps
- [ ] Advanced analytics and reporting
- [ ] Social features (friends, teams)
- [ ] Venue management system
- [ ] Integration with football leagues

### Technical Improvements
- [ ] Redis caching layer
- [ ] CDN for static assets
- [ ] Performance monitoring
- [ ] Automated testing suite
- [ ] CI/CD pipeline
- [ ] Production deployment on AWS/Vercel

## 📝 Important Notes for Future Development

### Code Standards
- Use functional components with hooks (no class components)
- Follow REST API conventions for new endpoints
- Implement proper error handling and validation
- Use TypeScript for better type safety (future migration)
- Maintain consistent code formatting

### Security Considerations
- Never expose API keys in frontend code
- Always validate and sanitize user inputs
- Use HTTPS in production
- Implement proper rate limiting
- Regular security audits and dependency updates

### Performance Guidelines
- Implement lazy loading for components
- Use React.memo for expensive components
- Optimize database queries with proper indexing
- Use pagination for large data sets
- Implement caching strategies

### Deployment Checklist
- [ ] Environment variables for production
- [ ] Database connection strings updated
- [ ] CORS settings for production domain
- [ ] Firebase configuration for production
- [ ] Razorpay webhook URLs updated
- [ ] SSL certificates configured
- [ ] Performance monitoring setup

---

**This documentation serves as a complete reference for continuing development of the PlaySplit website. Any AI assistant or developer can use this to understand the full context and continue building features.**

*Last Updated: August 21, 2025*
*Project Status: Fully Functional Development Version*
