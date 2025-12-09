# Auth Backend (Express.js + JWT)

Express.js authentication server with JWT tokens.

## Features

- User authentication with JWT
- Password hashing with bcrypt
- Token verification middleware
- CORS enabled
- Protected routes

## Setup

```bash
# Install dependencies
npm install
```

## Run

### Production mode
```bash
npm start
```

### Development mode (with auto-reload)
```bash
npm run dev
```

Backend will run on http://localhost:5001

## Test Credentials

| Username | Password  | Role  |
|----------|-----------|-------|
| admin    | admin123  | admin |
| user     | user123   | user  |

## API Endpoints

### POST /api/auth/login
Login and get JWT token

**Request:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "admin",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

### GET /api/auth/verify
Verify if token is valid

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "valid": true,
  "user": { ... }
}
```

### GET /api/auth/me
Get current user info

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": 1,
  "username": "admin",
  "name": "Admin User",
  "email": "admin@example.com",
  "role": "admin"
}
```

### POST /api/auth/logout
Logout (optional for stateless JWT)

**Headers:**
```
Authorization: Bearer <token>
```

## Example Usage

### Login
```bash
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

### Verify Token
```bash
curl http://localhost:5001/api/auth/verify \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get Current User
```bash
curl http://localhost:5001/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Security Notes

- **JWT_SECRET**: Change the secret key in production and use environment variables
- **Password Storage**: Passwords are hashed with bcrypt
- **Token Expiration**: Tokens expire after 24 hours
- **HTTPS**: Use HTTPS in production
- **Environment Variables**: Store sensitive data in .env files (not committed to git)

## Production Recommendations

1. Use environment variables for secrets:
   ```javascript
   const JWT_SECRET = process.env.JWT_SECRET;
   ```

2. Use a real database (MongoDB, PostgreSQL, etc.)

3. Implement token refresh mechanism

4. Add rate limiting for login attempts

5. Use HTTPS only

6. Implement token blacklisting for logout

7. Add password strength validation

8. Implement email verification

9. Add 2FA (Two-Factor Authentication)
