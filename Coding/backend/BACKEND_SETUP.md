# Backend Setup - Phase A Complete ✅

## What's Been Implemented

Phase A of the backend authentication system has been successfully completed. Here's what was created:

### 1. **Dependencies Installed**
- `mongoose` - MongoDB ODM
- `bcryptjs` - Password hashing
- `body-parser` - Request body parsing
- `jsonwebtoken` - JWT authentication
- `express` - Web framework (already installed)

### 2. **Project Structure**
```
backend/
├── config.js              # Configuration file with JWT secret
├── index.js               # Main Express server with all routes
├── middleware/
│   └── is-auth.js        # Authentication middleware
├── models/
│   └── User.js           # User Mongoose model
├── node_modules/
├── package.json
└── package-lock.json
```

### 3. **API Endpoints**

#### POST `/api/register`
- **Description**: Register a new user
- **Request Body**: 
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Response** (Success):
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "user": {
      "id": "...",
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
  ```

#### POST `/api/login`
- **Description**: Login and receive JWT token
- **Request Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Response** (Success):
  ```json
  {
    "success": true,
    "token": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```

#### GET `/api/profile`
- **Description**: Protected route that requires authentication
- **Headers Required**: `Authorization: Bearer <token>`
- **Response**:
  ```json
  {
    "success": true,
    "user": {
      "id": "...",
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
  ```

### 4. **Features Implemented**

✅ **User Registration**
- Validates input (name, email, password)
- Checks for existing users
- Hashes password using bcrypt
- Saves user to MongoDB

✅ **User Login**
- Validates credentials
- Compares password with bcrypt
- Generates JWT token (expires in 1 hour)
- Returns Bearer token

✅ **Authentication Middleware**
- Verifies JWT tokens
- Extracts user data from token
- Protects routes (example: `/api/profile`)

✅ **User Model**
- Mongoose schema with name, email, password
- Timestamps for createdAt and updatedAt
- Email validation and uniqueness

## Important: MongoDB Connection

⚠️ **Before running the server**, you need to update the MongoDB connection string in `backend/index.js` (line 19):

```javascript
const mongoURI = 'mongodb+srv://YOUR-ACTUAL-CONNECTION-STRING';
```

Replace this with your actual MongoDB Atlas connection string.

## How to Run

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Start the server:
   ```bash
   npm start
   ```

3. The server will run on `http://localhost:5000`

## Testing the Endpoints

You can test the API using tools like:
- Postman
- curl
- Thunder Client (VS Code extension)

### Example curl commands:

**Register:**
```bash
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"password123"}'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

**Get Profile (Protected):**
```bash
curl -X GET http://localhost:5000/api/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Next Steps

Phase A is complete! Ready for:
- Phase B: Backend API for parking spaces
- Phase C: Frontend implementation
- Phase D: Testing and deployment


