# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

**PlaySplit** is a comprehensive full-stack football match organization platform that allows users to create, join, and manage football matches with integrated payment processing and real-time updates.

**Tech Stack:**
- **Frontend**: React.js 18 with Tailwind CSS, Framer Motion, Firebase Auth
- **Backend**: Node.js with Express.js, MongoDB Atlas, Socket.io
- **Payment Integration**: Razorpay
- **Authentication**: Firebase Authentication with Google OAuth
- **Deployment**: Vercel (frontend + serverless API)

## Development Commands

### Initial Setup
```bash
# Install all dependencies (run from root)
npm install

# Setup backend (alternative approach)
cd backend
npm install
cp .env.example .env
# Configure environment variables in .env

# Setup frontend (alternative approach)  
cd frontend
npm install
cp .env.example .env
# Configure environment variables in .env
```

### Development Workflow
```bash
# Start full-stack development (from root)
npm run dev  # Uses Vercel dev for serverless functions + frontend

# Alternative: Run separately
# Backend (terminal 1)
cd backend && npm run dev  # Starts on http://localhost:5000

# Frontend (terminal 2) 
cd frontend && npm start   # Starts on http://localhost:3000
```

### Build & Test
```bash
# Build frontend for production
npm run build  # or cd frontend && npm run build

# Frontend linting & formatting
cd frontend
npm run lint        # ESLint check
npm run lint:fix    # Auto-fix lint issues
npm run format      # Prettier formatting
npm run format:check # Check formatting

# Backend development
cd backend
npm run dev    # Development with nodemon
npm start      # Production start
npm test       # Run tests (if available)
```

### Deployment
```bash
# Deploy to Vercel (from root)
vercel --prod

# Build verification
npm run vercel-build  # Vercel build command
```

## Architecture Overview

### Project Structure
This is a **monorepo** with hybrid deployment architecture:

```
├── api/                    # Vercel serverless functions (production backend)
│   ├── config/            # Database, Firebase, Razorpay configs
│   ├── middleware/        # Auth, error handling, rate limiting
│   ├── models/           # MongoDB schemas (User, Match, Payment)
│   ├── routes/           # API endpoints
│   └── index.js          # Serverless function entry point
├── backend/              # Traditional Express server (development)
│   └── src/              # Same structure as api/ folder
├── frontend/             # React.js application
│   └── src/
│       ├── components/   # Reusable UI components
│       ├── contexts/     # React Context (AuthContext)
│       ├── pages/        # Route components
│       └── config/       # API and Firebase configuration
└── locked-details/       # Complete project documentation
```

### Key Architectural Patterns

**Backend (API Layer):**
- **MVC Pattern**: Models (Mongoose schemas), Controllers (route handlers), Views (JSON responses)
- **Middleware Pipeline**: Authentication → Validation → Rate Limiting → Business Logic
- **RESTful API Design**: Consistent HTTP methods and response formats
- **Real-time Communication**: Socket.io for live match updates
- **Payment Processing**: Razorpay integration with webhook handling

**Frontend (React Architecture):**
- **Context-based State Management**: AuthContext for authentication state
- **Protected Routes**: Role-based access control (user/admin)
- **Component Composition**: Reusable UI components with prop-based customization
- **API Integration**: Axios with request/response interceptors for auth tokens
- **Real-time Updates**: Socket.io client for live match data

**Database Design:**
- **MongoDB Collections**: Users, Matches, Payments with proper indexing
- **Relationship Modeling**: Referenced documents for performance
- **Schema Validation**: Mongoose schemas with business rule validation
- **Aggregation Pipelines**: Complex queries for analytics and statistics

### Authentication Flow
1. **Frontend**: Firebase SDK handles Google OAuth
2. **Token Exchange**: Firebase ID token sent to backend
3. **Verification**: Backend verifies token with Firebase Admin SDK
4. **User Creation/Login**: MongoDB user record created/updated
5. **Authorization**: JWT-like Firebase tokens for subsequent requests

### Payment Processing Flow
1. **Match Creation**: User creates match with cost details
2. **Player Registration**: Users join match, payment obligations created
3. **Payment Link Generation**: Razorpay payment links created per player
4. **Payment Processing**: Users complete payments via Razorpay
5. **Webhook Handling**: Backend processes payment confirmations
6. **Real-time Updates**: Socket.io broadcasts payment status to all participants

## Key Components and Patterns

### Backend API Structure
- **Route Organization**: Separate route files by domain (auth, matches, payments, users, admin)
- **Middleware Stack**: `authenticateToken` → `requireAdmin` → `asyncHandler` → business logic
- **Error Handling**: Centralized error handler with consistent JSON error responses
- **Validation**: Express-validator for request validation
- **Database Operations**: Mongoose with proper error handling and transactions where needed

### Frontend Component Patterns
- **Page Components**: Full-screen route components (HomePage, DashboardPage, etc.)
- **Layout Components**: Navigation, footer, protected route wrappers
- **UI Components**: Reusable elements (LoadingSpinner, buttons, forms)
- **Context Providers**: AuthContext wraps entire app for global authentication state

### Real-time Features
- **Socket.io Rooms**: Users join match-specific rooms for targeted updates
- **Event Broadcasting**: Match updates, payment confirmations, admin actions
- **Client Synchronization**: Frontend automatically updates when receiving socket events

## Important Configuration

### Environment Variables
**Backend (.env):**
- `MONGODB_URI`: MongoDB Atlas connection string
- `FIREBASE_*`: Firebase Admin SDK credentials
- `RAZORPAY_KEY_ID/SECRET`: Payment gateway credentials
- `JWT_SECRET`: Token signing secret
- `CLIENT_URL`: Frontend URL for CORS

**Frontend (.env):**
- `REACT_APP_API_URL`: Backend API base URL
- `REACT_APP_FIREBASE_*`: Firebase client configuration

### Key Files to Understand
- `api/index.js` or `backend/server.js`: Server entry point with middleware setup
- `frontend/src/contexts/AuthContext.js`: Global authentication state management
- `frontend/src/config/api.js`: Axios configuration with auth interceptors
- `api/models/`: Mongoose schemas defining database structure
- `vercel.json`: Deployment configuration for Vercel serverless functions

## Database Schema Summary

**Users Collection:**
- Authentication data (firebaseUid, email, name)
- Role-based access control (player/admin)
- Statistics and preferences
- Profile information

**Matches Collection:**  
- Match details (title, venue, date/time, cost)
- Organizer and player relationships
- Payment tracking per player
- Match status lifecycle (open → started → completed)
- Support for both regular and "quick matches"

**Payments Collection:**
- Razorpay integration data
- Payment status tracking
- User and match relationships
- Transaction metadata

## Development Tips

### Working with the Codebase
1. **Start with Authentication**: The AuthContext is central to most app functionality
2. **API First**: Backend API endpoints drive frontend functionality
3. **Real-time Features**: Socket.io events keep match data synchronized
4. **Payment Integration**: Razorpay webhooks handle payment confirmations asynchronously
5. **Role-based Access**: Admin routes and components have separate authorization

### Adding New Features
1. **Backend**: Create route → add validation → implement business logic → test API
2. **Frontend**: Create component → add to routing → integrate with API → handle loading/error states
3. **Real-time**: Add socket.io events if the feature needs live updates
4. **Database**: Update Mongoose schemas if new data structures are needed

### Testing Approach
- **API Testing**: Use Postman or similar tools for endpoint testing
- **Authentication**: Test with actual Google OAuth flow
- **Payments**: Use Razorpay test credentials for payment flow testing
- **Real-time**: Test socket.io events with multiple browser tabs

### Common Patterns
- **Error Handling**: All async operations wrapped in try-catch with user-friendly error messages
- **Loading States**: UI shows loading spinners during API calls
- **Form Validation**: Client-side validation with server-side verification
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Animations**: Framer Motion for smooth user interactions

This codebase follows modern full-stack JavaScript patterns with a focus on user experience, payment processing, and real-time collaboration features specific to sports match organization.
