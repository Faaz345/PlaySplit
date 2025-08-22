# PlaySplit - Football Match Management Platform 🏈

## 📋 Project Overview

**PlaySplit** is a comprehensive web platform designed to help football enthusiasts find, join, and organize matches in their area. The platform connects players, handles match logistics, and manages payments seamlessly.

### 🎯 Key Features

- **Match Discovery**: Browse and search for football matches near you
- **Easy Joining**: Join matches with simple click-to-join functionality
- **Payment Integration**: Secure payment processing via Razorpay
- **User Profiles**: Manage personal information and match history
- **Admin Dashboard**: Comprehensive admin panel for platform management
- **Real-time Updates**: Live match status and player updates
- **Responsive Design**: Works perfectly on desktop and mobile devices

---

## 🏗️ Technical Architecture

### **Frontend Stack**
- **Framework**: React 18 with modern hooks
- **Routing**: React Router DOM v6
- **Styling**: Tailwind CSS with custom glass-morphism design
- **Animations**: Framer Motion for smooth UI transitions
- **State Management**: React hooks and context
- **Icons**: React Icons (Font Awesome)
- **Notifications**: React Hot Toast
- **HTTP Client**: Axios

### **Backend Stack**
- **Runtime**: Node.js with Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: Firebase Auth integration
- **Payment Gateway**: Razorpay integration
- **File Storage**: Multer for image uploads
- **Security**: CORS, helmet, express-rate-limit
- **Environment**: dotenv for configuration

### **Development Tools**
- **Package Manager**: npm
- **Build Tool**: Create React App (Vite could be used for faster builds)
- **Code Quality**: ESLint, Prettier (can be added)
- **Version Control**: Git

---

## 📁 Project Structure

```
PlaySplit Website v3/
├── frontend/                   # React frontend application
│   ├── public/                # Static assets
│   │   ├── index.html         # Main HTML template
│   │   └── favicon.ico        # Site favicon
│   ├── src/                   # Source code
│   │   ├── components/        # Reusable UI components
│   │   │   ├── ui/           # Basic UI components
│   │   │   ├── admin/        # Admin-specific components
│   │   │   └── auth/         # Authentication components
│   │   ├── pages/            # Main page components
│   │   │   ├── admin/        # Admin dashboard pages
│   │   │   ├── auth/         # Authentication pages
│   │   │   └── matches/      # Match-related pages
│   │   ├── config/           # Configuration files
│   │   │   ├── api.js        # Axios configuration
│   │   │   └── firebase.js   # Firebase configuration
│   │   ├── context/          # React context providers
│   │   ├── hooks/            # Custom React hooks
│   │   ├── utils/            # Utility functions
│   │   ├── App.js            # Main app component
│   │   └── index.js          # React entry point
│   ├── package.json          # Frontend dependencies
│   └── tailwind.config.js    # Tailwind CSS configuration
│
├── backend/                   # Node.js backend API
│   ├── controllers/          # Request handlers
│   │   ├── authController.js # Authentication logic
│   │   ├── matchController.js# Match management
│   │   ├── userController.js # User management
│   │   └── adminController.js# Admin operations
│   ├── middleware/           # Custom middleware
│   │   ├── auth.js          # Authentication middleware
│   │   ├── admin.js         # Admin authorization
│   │   └── upload.js        # File upload handling
│   ├── models/              # MongoDB schemas
│   │   ├── User.js          # User model
│   │   ├── Match.js         # Match model
│   │   └── Payment.js       # Payment model
│   ├── routes/              # API route definitions
│   │   ├── auth.js          # Authentication routes
│   │   ├── matches.js       # Match routes
│   │   ├── users.js         # User routes
│   │   └── admin.js         # Admin routes
│   ├── uploads/             # Uploaded files storage
│   ├── config/              # Configuration files
│   │   └── database.js      # MongoDB connection
│   ├── utils/               # Utility functions
│   ├── .env                 # Environment variables
│   ├── server.js            # Server entry point
│   └── package.json         # Backend dependencies
│
└── PlaySplit INFO/           # Project documentation
    ├── README.md            # This file
    ├── SETUP.md            # Setup instructions
    ├── API-DOCS.md         # API documentation
    ├── FEATURES.md         # Detailed feature list
    └── COMMANDS.md         # Command reference
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- Firebase project setup
- Razorpay account (for payments)

### 1. Clone and Install
```bash
cd "C:\Users\faazr\Desktop\PlaySplit Website v3"

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Environment Setup
Create `.env` files in both backend and frontend directories (see SETUP.md for details)

### 3. Start Development Servers
```bash
# Terminal 1 - Start backend
cd backend
npm run dev

# Terminal 2 - Start frontend
cd frontend
npm start
```

### 4. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Admin Dashboard**: http://localhost:3000/admin

---

## 👥 User Roles & Permissions

### **Regular Users**
- Browse available matches
- Join/leave matches
- Make payments for matches
- View match history
- Manage personal profile
- Receive match notifications

### **Admin Users**
- All regular user permissions
- Access admin dashboard
- Manage all users (suspend, activate, delete)
- Manage all matches (edit, cancel, complete)
- View payment transactions
- Access analytics and reports
- Configure system settings
- Handle user support issues

---

## 💳 Payment Integration

**PlaySplit** uses **Razorpay** for secure payment processing:

- **Test Mode**: Currently configured for testing
- **Payment Methods**: UPI, Cards, Net Banking, Wallets
- **Security**: PCI DSS compliant payment processing
- **Webhooks**: Automatic payment verification
- **Refunds**: Automated refund processing capability

---

## 🔐 Authentication & Security

### **Firebase Authentication**
- Email/Password authentication
- Google Sign-in integration ready
- JWT token-based authorization
- Secure user session management

### **Security Measures**
- CORS protection
- Rate limiting on API endpoints
- Input validation and sanitization
- Secure password handling
- Admin route protection
- File upload security

---

## 📱 Responsive Design

**PlaySplit** features a modern, responsive design that works seamlessly across:

- **Desktop**: Full-featured experience with sidebar navigation
- **Tablet**: Optimized layout with touch-friendly interfaces
- **Mobile**: Mobile-first approach with collapsible navigation
- **Progressive Web App**: Can be installed as a PWA

### **Design Features**
- **Glass Morphism**: Modern frosted glass effect
- **Dark Theme**: Eye-friendly dark color scheme
- **Smooth Animations**: Framer Motion powered transitions
- **Loading States**: Comprehensive loading indicators
- **Error Handling**: User-friendly error messages
- **Accessibility**: WCAG compliant design patterns

---

## 🔄 Development Workflow

### **Git Workflow**
```bash
# Development workflow
git checkout -b feature/new-feature
# Make changes
git add .
git commit -m "Add new feature"
git push origin feature/new-feature
# Create pull request
```

### **Testing Strategy**
- Unit tests for utility functions
- Component testing with React Testing Library
- API endpoint testing with Jest/Supertest
- Integration testing for payment flows
- Manual testing for UI/UX

### **Deployment Pipeline**
1. **Development** → Local testing
2. **Staging** → Pre-production testing
3. **Production** → Live deployment

---

## 📊 Database Schema

### **Users Collection**
```javascript
{
  _id: ObjectId,
  firebaseUid: String,
  name: String,
  email: String,
  role: String, // 'player' | 'admin'
  isActive: Boolean,
  profileImage: String,
  createdAt: Date,
  updatedAt: Date
}
```

### **Matches Collection**
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  location: String,
  dateTime: Date,
  duration: Number,
  maxPlayers: Number,
  costPerPlayer: Number,
  totalCost: Number,
  createdBy: ObjectId,
  players: [{
    user: ObjectId,
    joinedAt: Date,
    paymentStatus: String
  }],
  status: String, // 'draft' | 'open' | 'started' | 'completed' | 'cancelled'
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🎮 Admin Dashboard Features

### **User Management**
- View all users with filtering and search
- Suspend/activate user accounts
- Change user roles (player ↔ admin)
- Ban users permanently
- Delete user accounts
- View user statistics and activity

### **Match Management**
- View all matches with detailed information
- Edit match details (date, time, location, etc.)
- Manage match players (add/remove)
- Force complete matches
- Cancel matches with notifications
- Delete matches permanently

### **Payment Management**
- Monitor all transactions
- View payment statuses
- Handle failed payments
- Process refunds
- Generate payment reports

### **Analytics & Reports**
- User growth metrics
- Match performance statistics
- Revenue analytics
- System health indicators
- Exportable reports (CSV, JSON)

### **System Settings**
- Platform configuration
- Payment gateway settings
- Notification preferences
- Security settings
- System maintenance

---

## 🌟 Future Enhancements

### **Planned Features**
- [ ] Real-time chat for matches
- [ ] Team formation and management
- [ ] Tournament organization
- [ ] Player ratings and reviews
- [ ] Advanced matching algorithms
- [ ] Push notifications
- [ ] Mobile app (React Native)
- [ ] Multi-language support
- [ ] Video match highlights
- [ ] Social media integration

### **Technical Improvements**
- [ ] GraphQL API implementation
- [ ] Redis caching layer
- [ ] Microservices architecture
- [ ] Docker containerization
- [ ] CI/CD pipeline setup
- [ ] Automated testing suite
- [ ] Performance monitoring
- [ ] SEO optimization

---

## 📞 Support & Contact

### **Development Team**
- **Lead Developer**: Faaz
- **Project Type**: Football match management platform
- **Technology Stack**: MERN + Firebase + Razorpay

### **Project Links**
- **Repository**: Local development environment
- **Documentation**: This folder
- **Issue Tracking**: GitHub Issues (when repository is online)

---

## 📄 License

This project is developed for educational and portfolio purposes. Commercial use requires proper licensing and compliance with third-party service terms (Firebase, Razorpay, etc.).

---

**Last Updated**: August 2025  
**Version**: 3.0  
**Status**: Active Development
