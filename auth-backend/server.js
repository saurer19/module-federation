const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 5001;
const JWT_SECRET = 'your-secret-key-change-in-production'; // In production, use environment variable
const TODO_BACKEND_URL = 'http://localhost:5000'; // Todo backend URL

// Middleware
app.use(cors());
app.use(express.json());

// Hardcoded user (in production, use a database)
const USERS = [
  {
    id: 1,
    username: 'admin',
    password: bcrypt.hashSync('admin123', 10), // Password: admin123
    name: 'Gabriel Rivas',
    email: 'me@gabrielrivas.dev',
    role: 'admin'
  },
  {
    id: 2,
    username: 'user',
    password: bcrypt.hashSync('user123', 10), // Password: user123
    name: 'Regular User',
    email: 'user@example.com',
    role: 'user'
  }
];

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Auth backend is running' });
});

// Login endpoint
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  // Find user
  const user = USERS.find(u => u.username === username);

  if (!user) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  // Verify password
  const validPassword = await bcrypt.compare(password, user.password);

  if (!validPassword) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  // Generate main auth JWT token
  const token = jwt.sign(
    {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  // Request todo-specific token from todo-backend
  let todoToken = null;
  try {
    const todoBackendResponse = await fetch(`${TODO_BACKEND_URL}/api/token/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId: user.id,
        username: user.username,
        name: user.name
      })
    });

    if (todoBackendResponse.ok) {
      const data = await todoBackendResponse.json();
      todoToken = data.todoToken;
      console.log(`✅ Todo token generated for user: ${user.username}`);
    } else {
      console.error('❌ Failed to generate todo token from todo-backend');
    }
  } catch (error) {
    console.error('❌ Error requesting todo token:', error.message);
  }

  // Return tokens and user info (without password)
  res.json({
    token,
    todoToken,
    user: {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
});

// Verify token endpoint
app.get('/api/auth/verify', authenticateToken, (req, res) => {
  res.json({
    valid: true,
    user: req.user
  });
});

// Get current user endpoint
app.get('/api/auth/me', authenticateToken, (req, res) => {
  const user = USERS.find(u => u.id === req.user.id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({
    id: user.id,
    username: user.username,
    name: user.name,
    email: user.email,
    role: user.role
  });
});

// Logout endpoint (optional - JWT is stateless)
app.post('/api/auth/logout', authenticateToken, (req, res) => {
  // In a real app, you might want to blacklist the token
  res.json({ message: 'Logged out successfully' });
});

// Protected route example
app.get('/api/protected', authenticateToken, (req, res) => {
  res.json({
    message: 'This is a protected route',
    user: req.user
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Auth backend is running on http://localhost:${PORT}`);
  console.log(`🔐 Login endpoint: http://localhost:${PORT}/api/auth/login`);
  console.log(`\n📝 Test credentials:`);
  console.log(`   Username: admin | Password: admin123`);
  console.log(`   Username: user  | Password: user123`);
});
