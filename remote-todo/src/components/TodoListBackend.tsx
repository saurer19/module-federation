import React, { useState, useEffect } from 'react';
import TodoList from './TodoList';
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
  const handleAddTodo = async (newTodo: Todo) => {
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
          text: newTodo.text,
          completed: newTodo.completed,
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

      const createdTodo = await response.json();
      setTodos([...todos, createdTodo]);
    } catch (err) {
      console.error('Failed to add todo:', err);
      setError(err instanceof Error ? err.message : 'Failed to add todo');
    }
  };

  // Update a todo
  const handleUpdateTodo = async (id: number, updates: Partial<Todo>) => {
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
        body: JSON.stringify(updates),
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
    <div>
      <div className="backend-info">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"></circle>
          <path d="M12 16v-4"></path>
          <path d="M12 8h.01"></path>
        </svg>
        <span>Connected to Express backend: {backendUrl}</span>
        {authToken && <span style={{marginLeft: '10px', color: '#10b981'}}>🔒 Authenticated</span>}
      </div>

      <TodoList
        todos={todos}
        onTodoAdd={handleAddTodo}
        onTodoUpdate={handleUpdateTodo}
        onTodoDelete={handleDeleteTodo}
      />

      <div className="todo-footer">
        <span className="todo-count">
          {todos.filter(t => !t.completed).length} item{todos.filter(t => !t.completed).length !== 1 ? 's' : ''} left
        </span>
      </div>
    </div>
  );
};

export default TodoListBackend;
