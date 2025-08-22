# PlaySplit API Documentation 🔌

Complete API reference for the PlaySplit backend services.

## 📚 Table of Contents

- [Base Configuration](#base-configuration)
- [Authentication Endpoints](#authentication-endpoints)
- [User Endpoints](#user-endpoints)
- [Match Endpoints](#match-endpoints)
- [Payment Endpoints](#payment-endpoints)
- [Admin Endpoints](#admin-endpoints)
- [Error Handling](#error-handling)
- [Rate Limiting](#rate-limiting)
- [Status Codes](#status-codes)

---

## 🔧 Base Configuration

### **Base URL**
```
http://localhost:5000/api
```

### **Headers**
```javascript
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <firebase-jwt-token>"
}
```

### **Response Format**
All API responses follow this structure:
```javascript
{
  "success": boolean,
  "message": "string",
  "data": object | array | null,
  "error": string | null,
  "timestamp": "2023-12-25T10:00:00.000Z"
}
```

---

## 🔐 Authentication Endpoints

### **POST /auth/register**
Register a new user account.

**Request Body:**
```javascript
{
  "firebaseUid": "firebase-user-id",
  "name": "John Doe",
  "email": "john@example.com"
}
```

**Response (201):**
```javascript
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "674a1b2c3d4e5f6789abcdef",
      "firebaseUid": "firebase-user-id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "player",
      "isActive": true,
      "createdAt": "2023-12-25T10:00:00.000Z",
      "updatedAt": "2023-12-25T10:00:00.000Z"
    }
  }
}
```

### **GET /auth/me**
Get current user information.

**Headers Required:**
```
Authorization: Bearer <firebase-jwt-token>
```

**Response (200):**
```javascript
{
  "success": true,
  "data": {
    "user": {
      "_id": "674a1b2c3d4e5f6789abcdef",
      "firebaseUid": "firebase-user-id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "player",
      "isActive": true,
      "profileImage": "url-to-image",
      "createdAt": "2023-12-25T10:00:00.000Z",
      "updatedAt": "2023-12-25T10:00:00.000Z"
    }
  }
}
```

### **PUT /auth/profile**
Update user profile information.

**Request Body:**
```javascript
{
  "name": "John Smith",
  "profileImage": "new-image-url"
}
```

**Response (200):**
```javascript
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      // Updated user object
    }
  }
}
```

---

## 👤 User Endpoints

### **GET /users/profile**
Get user profile (same as /auth/me).

### **PUT /users/profile**
Update user profile (same as /auth/profile).

### **POST /users/upload-avatar**
Upload user avatar image.

**Content-Type:** `multipart/form-data`

**Request Body:**
```
file: <image-file>
```

**Response (200):**
```javascript
{
  "success": true,
  "message": "Avatar uploaded successfully",
  "data": {
    "imageUrl": "http://localhost:5000/uploads/profiles/filename.jpg"
  }
}
```

---

## ⚽ Match Endpoints

### **GET /matches**
Get all available matches.

**Query Parameters:**
```
?status=open&limit=20&skip=0&location=Delhi
```

**Response (200):**
```javascript
{
  "success": true,
  "data": {
    "matches": [
      {
        "_id": "674a1b2c3d4e5f6789abcdef",
        "title": "Evening Football",
        "description": "Casual football match",
        "location": "Central Park, Delhi",
        "dateTime": "2023-12-25T18:00:00.000Z",
        "duration": 90,
        "maxPlayers": 10,
        "costPerPlayer": 100,
        "totalCost": 1000,
        "createdBy": {
          "_id": "674a1b2c3d4e5f6789abcdef",
          "name": "John Doe",
          "email": "john@example.com"
        },
        "players": [
          {
            "user": {
              "_id": "674a1b2c3d4e5f6789abcdef",
              "name": "Jane Smith",
              "email": "jane@example.com"
            },
            "joinedAt": "2023-12-24T10:00:00.000Z",
            "paymentStatus": "pending"
          }
        ],
        "status": "open",
        "createdAt": "2023-12-24T09:00:00.000Z",
        "updatedAt": "2023-12-24T10:00:00.000Z"
      }
    ],
    "pagination": {
      "total": 25,
      "page": 1,
      "pages": 3,
      "limit": 10
    }
  }
}
```

### **GET /matches/:id**
Get specific match details.

**Response (200):**
```javascript
{
  "success": true,
  "data": {
    "match": {
      // Full match object with populated fields
    }
  }
}
```

### **POST /matches**
Create a new match.

**Request Body:**
```javascript
{
  "title": "Evening Football",
  "description": "Casual football match for beginners",
  "location": "Central Park, Delhi",
  "dateTime": "2023-12-25T18:00:00.000Z",
  "duration": 90,
  "maxPlayers": 10,
  "costPerPlayer": 100,
  "totalCost": 1000
}
```

**Response (201):**
```javascript
{
  "success": true,
  "message": "Match created successfully",
  "data": {
    "match": {
      // Created match object
    }
  }
}
```

### **PUT /matches/:id**
Update match details (only by match creator).

**Request Body:**
```javascript
{
  "title": "Updated Match Title",
  "location": "New Location",
  "dateTime": "2023-12-26T18:00:00.000Z",
  "maxPlayers": 12,
  "costPerPlayer": 120
}
```

**Response (200):**
```javascript
{
  "success": true,
  "message": "Match updated successfully",
  "data": {
    "match": {
      // Updated match object
    }
  }
}
```

### **POST /matches/:id/join**
Join a match.

**Response (200):**
```javascript
{
  "success": true,
  "message": "Successfully joined the match",
  "data": {
    "match": {
      // Updated match with user added to players
    },
    "paymentRequired": true,
    "paymentAmount": 100
  }
}
```

### **DELETE /matches/:id/leave**
Leave a match.

**Response (200):**
```javascript
{
  "success": true,
  "message": "Successfully left the match",
  "data": {
    "match": {
      // Updated match with user removed
    },
    "refundProcessed": true
  }
}
```

### **DELETE /matches/:id**
Delete a match (only by creator).

**Response (200):**
```javascript
{
  "success": true,
  "message": "Match deleted successfully"
}
```

### **GET /matches/my-matches**
Get user's joined matches.

**Response (200):**
```javascript
{
  "success": true,
  "data": {
    "matches": [
      // Array of matches user has joined
    ]
  }
}
```

---

## 💳 Payment Endpoints

### **POST /payments/create-order**
Create Razorpay payment order.

**Request Body:**
```javascript
{
  "matchId": "674a1b2c3d4e5f6789abcdef",
  "amount": 100
}
```

**Response (200):**
```javascript
{
  "success": true,
  "data": {
    "orderId": "order_razorpay_id",
    "amount": 10000, // Amount in paise
    "currency": "INR",
    "keyId": "rzp_test_key_id"
  }
}
```

### **POST /payments/verify**
Verify payment after successful transaction.

**Request Body:**
```javascript
{
  "orderId": "order_razorpay_id",
  "paymentId": "pay_razorpay_payment_id",
  "signature": "razorpay_signature",
  "matchId": "674a1b2c3d4e5f6789abcdef"
}
```

**Response (200):**
```javascript
{
  "success": true,
  "message": "Payment verified successfully",
  "data": {
    "payment": {
      "_id": "payment_doc_id",
      "orderId": "order_razorpay_id",
      "paymentId": "pay_razorpay_payment_id",
      "amount": 100,
      "status": "completed",
      "user": "user_id",
      "match": "match_id",
      "createdAt": "2023-12-25T10:00:00.000Z"
    }
  }
}
```

### **POST /payments/webhook**
Razorpay webhook endpoint (for automatic payment updates).

**Request Body:** (Sent by Razorpay)
```javascript
{
  "event": "payment.captured",
  "payload": {
    // Razorpay payment object
  }
}
```

**Response (200):**
```javascript
{
  "success": true,
  "message": "Webhook processed successfully"
}
```

---

## 👑 Admin Endpoints

### **GET /admin/users**
Get all users (admin only).

**Query Parameters:**
```
?role=player&status=active&limit=50&skip=0
```

**Response (200):**
```javascript
{
  "success": true,
  "data": {
    "users": [
      {
        "_id": "674a1b2c3d4e5f6789abcdef",
        "firebaseUid": "firebase-uid",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "player",
        "isActive": true,
        "stats": {
          "totalMatches": 5,
          "joinDate": "2023-12-01T10:00:00.000Z"
        },
        "createdAt": "2023-12-01T10:00:00.000Z",
        "updatedAt": "2023-12-25T10:00:00.000Z"
      }
    ],
    "pagination": {
      "total": 100,
      "page": 1,
      "pages": 2,
      "limit": 50
    }
  }
}
```

### **PUT /admin/users/:id**
Update user details (admin only).

**Request Body:**
```javascript
{
  "role": "admin",
  "isActive": false,
  "name": "Updated Name"
}
```

**Response (200):**
```javascript
{
  "success": true,
  "message": "User updated successfully",
  "data": {
    "user": {
      // Updated user object
    }
  }
}
```

### **DELETE /admin/users/:id**
Delete user account (admin only).

**Response (200):**
```javascript
{
  "success": true,
  "message": "User deleted successfully"
}
```

### **GET /admin/matches**
Get all matches (admin only).

**Query Parameters:**
```
?status=all&createdBy=user_id&limit=50&skip=0
```

**Response (200):**
```javascript
{
  "success": true,
  "data": {
    "matches": [
      // Array of all matches with admin-level details
    ],
    "pagination": {
      "total": 150,
      "page": 1,
      "pages": 3,
      "limit": 50
    }
  }
}
```

### **PUT /admin/matches/:id**
Update any match (admin only).

### **DELETE /admin/matches/:id**
Delete any match (admin only).

### **GET /admin/payments**
Get all payment transactions (admin only).

**Response (200):**
```javascript
{
  "success": true,
  "data": {
    "payments": [
      {
        "_id": "payment_id",
        "orderId": "order_razorpay_id",
        "paymentId": "pay_razorpay_payment_id",
        "amount": 100,
        "status": "completed",
        "method": "card",
        "user": {
          "name": "John Doe",
          "email": "john@example.com"
        },
        "match": {
          "title": "Evening Football",
          "location": "Central Park"
        },
        "createdAt": "2023-12-25T10:00:00.000Z"
      }
    ]
  }
}
```

### **GET /admin/analytics**
Get platform analytics (admin only).

**Query Parameters:**
```
?timeRange=30d&type=overview
```

**Response (200):**
```javascript
{
  "success": true,
  "data": {
    "metrics": {
      "userGrowth": {
        "current": 150,
        "previous": 120,
        "change": 25
      },
      "matchActivity": {
        "current": 75,
        "previous": 60,
        "change": 25
      },
      "revenue": {
        "current": 15000,
        "previous": 12000,
        "change": 25
      },
      "engagement": {
        "current": 85,
        "previous": 80,
        "change": 6.25
      }
    },
    "popularLocations": [
      {
        "location": "Central Park",
        "count": 25,
        "percentage": 35
      }
    ]
  }
}
```

---

## 🚫 Error Handling

### **Error Response Format**
```javascript
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message",
  "code": "ERROR_CODE",
  "timestamp": "2023-12-25T10:00:00.000Z"
}
```

### **Common Error Codes**

| Code | Description |
|------|-------------|
| `UNAUTHORIZED` | Invalid or missing authentication token |
| `FORBIDDEN` | Insufficient permissions |
| `NOT_FOUND` | Requested resource not found |
| `VALIDATION_ERROR` | Request validation failed |
| `DUPLICATE_ENTRY` | Resource already exists |
| `PAYMENT_FAILED` | Payment processing failed |
| `MATCH_FULL` | Match has reached maximum players |
| `MATCH_STARTED` | Cannot join match that has started |
| `INSUFFICIENT_BALANCE` | User has insufficient balance |

### **Validation Errors**
```javascript
{
  "success": false,
  "message": "Validation failed",
  "error": {
    "email": "Valid email is required",
    "name": "Name must be at least 2 characters",
    "dateTime": "Match date must be in the future"
  },
  "code": "VALIDATION_ERROR"
}
```

---

## ⏱️ Rate Limiting

### **Rate Limits**
- **General API**: 100 requests per 15 minutes per IP
- **Authentication**: 5 login attempts per 15 minutes per IP
- **File Upload**: 10 uploads per hour per user
- **Payment APIs**: 20 requests per hour per user

### **Rate Limit Headers**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640429400
```

### **Rate Limit Exceeded Response**
```javascript
{
  "success": false,
  "message": "Too many requests",
  "error": "Rate limit exceeded. Try again in 15 minutes.",
  "code": "RATE_LIMIT_EXCEEDED",
  "retryAfter": 900
}
```

---

## 📋 Status Codes

| Code | Meaning |
|------|---------|
| `200` | OK - Request successful |
| `201` | Created - Resource created successfully |
| `400` | Bad Request - Invalid request data |
| `401` | Unauthorized - Authentication required |
| `403` | Forbidden - Insufficient permissions |
| `404` | Not Found - Resource not found |
| `409` | Conflict - Resource already exists |
| `422` | Unprocessable Entity - Validation failed |
| `429` | Too Many Requests - Rate limit exceeded |
| `500` | Internal Server Error - Server error |
| `503` | Service Unavailable - Server maintenance |

---

## 🔍 Testing Examples

### **Using cURL**
```bash
# Register new user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firebaseUid":"test-uid","name":"Test User","email":"test@example.com"}'

# Get matches
curl http://localhost:5000/api/matches?status=open&limit=5

# Create match (with auth)
curl -X POST http://localhost:5000/api/matches \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"title":"Test Match","location":"Test Location","dateTime":"2023-12-25T18:00:00.000Z","maxPlayers":10,"costPerPlayer":100}'
```

### **Using JavaScript (Frontend)**
```javascript
// API client setup
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Get matches
const matches = await api.get('/matches?status=open');

// Create match
const newMatch = await api.post('/matches', {
  title: 'Evening Football',
  location: 'Central Park',
  dateTime: '2023-12-25T18:00:00.000Z',
  maxPlayers: 10,
  costPerPlayer: 100
});

// Join match
const joinResult = await api.post(`/matches/${matchId}/join`);
```

---

## 📊 Data Models

### **User Model**
```javascript
{
  _id: ObjectId,
  firebaseUid: String (required, unique),
  name: String (required),
  email: String (required, unique),
  role: String (enum: ['player', 'admin'], default: 'player'),
  isActive: Boolean (default: true),
  profileImage: String,
  createdAt: Date,
  updatedAt: Date
}
```

### **Match Model**
```javascript
{
  _id: ObjectId,
  title: String (required),
  description: String,
  location: String (required),
  dateTime: Date (required),
  duration: Number (minutes, default: 90),
  maxPlayers: Number (required, min: 6, max: 22),
  costPerPlayer: Number (default: 0),
  totalCost: Number,
  createdBy: ObjectId (ref: 'User'),
  players: [{
    user: ObjectId (ref: 'User'),
    joinedAt: Date,
    paymentStatus: String (enum: ['pending', 'paid', 'failed'])
  }],
  status: String (enum: ['draft', 'open', 'started', 'completed', 'cancelled']),
  createdAt: Date,
  updatedAt: Date
}
```

### **Payment Model**
```javascript
{
  _id: ObjectId,
  orderId: String (required, unique),
  paymentId: String,
  amount: Number (required),
  currency: String (default: 'INR'),
  status: String (enum: ['created', 'pending', 'completed', 'failed', 'refunded']),
  method: String,
  user: ObjectId (ref: 'User'),
  match: ObjectId (ref: 'Match'),
  razorpayData: Object,
  createdAt: Date,
  updatedAt: Date
}
```

---

**🔗 API Base URL**: http://localhost:5000/api  
**📧 Support**: Contact developer for API issues  
**📝 Version**: 3.0  
**📅 Last Updated**: August 2025
