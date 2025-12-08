import React, { useState, FormEvent } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useCreateTodo } from '../hooks/useTodos';
import './CreateTodoPage.css';

const CreateTodoPage: React.FC = () => {
  const [text, setText] = useState<string>('');
  const [error, setError] = useState<string>('');
  const navigate = useNavigate();
  const createTodo = useCreateTodo();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError('');

    if (!text.trim()) {
      setError('Please enter a task description');
      return;
    }

    try {
      await createTodo.mutateAsync({ text: text.trim() });
      navigate({ to: '/' });
    } catch (err) {
      setError('Failed to create todo. Please try again.');
    }
  };

  const handleCancel = (): void => {
    navigate({ to: '/' });
  };

  return (
    <div className="create-container">
      <div className="create-card">
        <div className="create-header">
          <button onClick={handleCancel} className="back-button" type="button">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            Back to List
          </button>
          <h2>Create New Task</h2>
        </div>

        <form onSubmit={handleSubmit} className="create-form">
          <div className="form-group">
            <label htmlFor="todo-text">Task Description</label>
            <textarea
              id="todo-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter your task here..."
              rows={4}
              className={error ? 'error' : ''}
              disabled={createTodo.isPending}
              autoFocus
            />
            {error && <span className="error-message">{error}</span>}
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={handleCancel}
              className="cancel-button"
              disabled={createTodo.isPending}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="submit-button"
              disabled={createTodo.isPending}
            >
              {createTodo.isPending ? (
                <>
                  <span className="spinner"></span>
                  Creating...
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  Create Task
                </>
              )}
            </button>
          </div>
        </form>

        {createTodo.isError && (
          <div className="alert alert-error">
            Failed to create task. Please try again.
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateTodoPage;
