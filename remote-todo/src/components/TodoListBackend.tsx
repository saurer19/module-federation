import React, { useState, useEffect } from 'react';
import './TodoList.css';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
  createdAt?: string;
}

interface TodoListBackendProps {
  backendUrl?: string;
  authToken?: string;
}

const TodoListBackend: React.FC<TodoListBackendProps> = ({
  backendUrl = 'http://localhost:5000/api/todos',
  authToken
}) => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodoText, setNewTodoText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch todos from backend
  const fetchTodos = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const headers: HeadersInit = {};
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const response = await fetch(backendUrl, { headers });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Unauthorized - please login first');
        }
        if (response.status === 403) {
          throw new Error('Forbidden - invalid or expired token');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setTodos(data);
    } catch (err) {
      console.error('Failed to fetch todos:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch todos');
    } finally {
      setIsLoading(false);
    }
  };

  // Load todos on mount
  useEffect(() => {
    fetchTodos();
  }, [backendUrl]);

  // Add a new todo
  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newTodoText.trim()) return;

    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const response = await fetch(backendUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          text: newTodoText,
          completed: false,
        }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Unauthorized - please login first');
        }
        if (response.status === 403) {
          throw new Error('Forbidden - invalid or expired token');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const newTodo = await response.json();
      setTodos([...todos, newTodo]);
      setNewTodoText('');
    } catch (err) {
      console.error('Failed to add todo:', err);
      setError(err instanceof Error ? err.message : 'Failed to add todo');
    }
  };

  // Toggle todo completion
  const handleToggleTodo = async (id: number) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const response = await fetch(`${backendUrl}/${id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          completed: !todo.completed,
        }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Unauthorized - please login first');
        }
        if (response.status === 403) {
          throw new Error('Forbidden - invalid or expired token');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const updatedTodo = await response.json();
      setTodos(todos.map(t => (t.id === id ? updatedTodo : t)));
    } catch (err) {
      console.error('Failed to update todo:', err);
      setError(err instanceof Error ? err.message : 'Failed to update todo');
    }
  };

  // Delete a todo
  const handleDeleteTodo = async (id: number) => {
    try {
      const headers: HeadersInit = {};
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const response = await fetch(`${backendUrl}/${id}`, {
        method: 'DELETE',
        headers,
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Unauthorized - please login first');
        }
        if (response.status === 403) {
          throw new Error('Forbidden - invalid or expired token');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      setTodos(todos.filter(t => t.id !== id));
    } catch (err) {
      console.error('Failed to delete todo:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete todo');
    }
  };

  if (isLoading) {
    return (
      <div className="todo-container">
        <div className="loading">Loading todos from backend...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="todo-container">
        <div className="error-banner">
          <strong>Error:</strong> {error}
          <button onClick={fetchTodos} className="retry-button">
            Retry
          </button>
        </div>
        <p className="error-help">
          Make sure the Express backend is running on <code>{backendUrl}</code>
          {!authToken && <><br/>Note: Authentication token is required for this backend</>}
        </p>
      </div>
    );
  }

  return (
    <div className="todo-container">
      <div className="backend-info">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"></circle>
          <path d="M12 16v-4"></path>
          <path d="M12 8h.01"></path>
        </svg>
        <span>Connected to Express backend: {backendUrl}</span>
        {authToken && <span style={{marginLeft: '10px', color: '#10b981'}}>🔒 Authenticated</span>}
      </div>

      <form onSubmit={handleAddTodo} className="todo-form">
        <input
          type="text"
          value={newTodoText}
          onChange={(e) => setNewTodoText(e.target.value)}
          placeholder="What needs to be done?"
          className="todo-input"
        />
        <button type="submit" className="add-button">
          Add Todo
        </button>
      </form>

      {todos.length === 0 ? (
        <div className="empty-state">
          <p>No todos yet. Add one above!</p>
        </div>
      ) : (
        <ul className="todo-list">
          {todos.map((todo) => (
            <li key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => handleToggleTodo(todo.id)}
                className="todo-checkbox"
              />
              <span className="todo-text">{todo.text}</span>
              <button
                onClick={() => handleDeleteTodo(todo.id)}
                className="delete-button"
                aria-label="Delete todo"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="todo-footer">
        <span className="todo-count">
          {todos.filter(t => !t.completed).length} item{todos.filter(t => !t.completed).length !== 1 ? 's' : ''} left
        </span>
      </div>
    </div>
  );
};

export default TodoListBackend;
