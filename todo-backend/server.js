const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'your-secret-key-change-in-production'; // Should match auth-backend secret

// Middleware
app.use(cors());
app.use(express.json());

// JWT verification middleware
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token is required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// In-memory todo storage
let todos = [
  { id: 1, text: 'Learn Express.js', completed: false, createdAt: new Date('2024-01-01T10:00:00').toISOString() },
  { id: 2, text: 'Build REST API', completed: true, createdAt: new Date('2024-01-02T10:00:00').toISOString() },
  { id: 3, text: 'Integrate with React', completed: false, createdAt: new Date('2024-01-03T10:00:00').toISOString() },
];

let nextId = 4;

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Express backend is running' });
});

// Generate todo token for a user (called by auth-backend)
app.post('/api/token/generate', (req, res) => {
  const { userId, username, name } = req.body;

  if (!userId || !username || !name) {
    return res.status(400).json({ error: 'userId, username, and name are required' });
  }

  // Generate todo-specific token
  const todoToken = jwt.sign(
    {
      id: userId,
      username: username,
      name: name,
      scope: 'todos'
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.json({ todoToken });
});

// Get all todos (protected)
app.get('/api/todos', verifyToken, (req, res) => {
  res.json(todos);
});

// Create a new todo (protected)
app.post('/api/todos', verifyToken, (req, res) => {
  const { text, completed = false } = req.body;

  if (!text) {
    return res.status(400).json({ error: 'Text is required' });
  }

  const newTodo = {
    id: nextId++,
    text,
    completed,
    createdAt: new Date().toISOString(),
  };

  todos.push(newTodo);
  res.status(201).json(newTodo);
});

// Update a todo (protected)
app.put('/api/todos/:id', verifyToken, (req, res) => {
  const id = parseInt(req.params.id);
  const { text, completed } = req.body;

  const todo = todos.find(t => t.id === id);

  if (!todo) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  if (text !== undefined) {
    todo.text = text;
  }

  if (completed !== undefined) {
    todo.completed = completed;
  }

  res.json(todo);
});

// Delete a todo (protected)
app.delete('/api/todos/:id', verifyToken, (req, res) => {
  const id = parseInt(req.params.id);
  const index = todos.findIndex(t => t.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  const deletedTodo = todos.splice(index, 1)[0];
  res.json(deletedTodo);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Express backend is running on http://localhost:${PORT}`);
  console.log(`📋 API endpoints available at http://localhost:${PORT}/api/todos`);
  console.log(`❤️  Health check at http://localhost:${PORT}/api/health`);
});
