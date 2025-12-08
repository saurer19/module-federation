import React from 'react';
import { Link } from '@tanstack/react-router';
import { useTodos, useUpdateTodo, useDeleteTodo } from '../hooks/useTodos';
import './TodoListPage.css';

const TodoListPage: React.FC = () => {
  const { data: todos = [], isLoading, error } = useTodos();
  const updateTodo = useUpdateTodo();
  const deleteTodo = useDeleteTodo();

  const toggleTodo = (id: number, completed: boolean): void => {
    updateTodo.mutate({ id, updates: { completed: !completed } });
  };

  const handleDelete = (id: number): void => {
    deleteTodo.mutate(id);
  };

  if (isLoading) {
    return (
      <div className="todo-container">
        <div className="loading">Loading todos...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="todo-container">
        <div className="error">
          Error loading todos: {error instanceof Error ? error.message : 'Unknown error'}
        </div>
      </div>
    );
  }

  return (
    <div className="todo-container">
      <div className="header-section">
        <h2>ToDo List</h2>
        <Link to="/create" className="create-link">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Create New
        </Link>
      </div>

      <ul className="todo-list">
        {todos.map((todo) => (
          <li key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
            <div className="todo-content">
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleTodo(todo.id, todo.completed)}
                className="todo-checkbox"
                disabled={updateTodo.isPending}
              />
              <span className="todo-text">{todo.text}</span>
            </div>
            <button
              className="delete-button"
              onClick={() => handleDelete(todo.id)}
              disabled={deleteTodo.isPending}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      {todos.length === 0 && (
        <div className="empty-message">
          <p>No tasks yet. Create one to get started!</p>
          <Link to="/create" className="empty-link">
            Create Your First Task
          </Link>
        </div>
      )}
    </div>
  );
};

export default TodoListPage;
