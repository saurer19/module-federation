# Todo Backend (Express.js)

Simple Express.js REST API for managing todos.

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

Backend will run on http://localhost:5000

## API Endpoints

- `GET /api/todos` - Get all todos
- `POST /api/todos` - Create a new todo
- `PUT /api/todos/:id` - Update a todo
- `DELETE /api/todos/:id` - Delete a todo
- `GET /api/health` - Health check

## Example Requests

### Get all todos
```bash
curl http://localhost:5000/api/todos
```

### Create a todo
```bash
curl -X POST http://localhost:5000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"text": "New todo"}'
```

### Update a todo
```bash
curl -X PUT http://localhost:5000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
```

### Delete a todo
```bash
curl -X DELETE http://localhost:5000/api/todos/1
```

### Health check
```bash
curl http://localhost:5000/api/health
```

## Response Format

### Todo Object
```json
{
  "id": 1,
  "text": "Learn Express.js",
  "completed": false,
  "createdAt": "2024-01-01T10:00:00.000Z"
}
```

### Error Response
```json
{
  "error": "Error message here"
}
```

## CORS

CORS is enabled for all origins to allow requests from the React frontend running on different ports.

## Data Storage

Todos are stored in memory and will be reset when the server restarts. For persistent storage, integrate with a database like MongoDB, PostgreSQL, or SQLite.
