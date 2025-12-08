import React, { useState } from 'react';
import './TodoList.css';

/**
 * TodoList component that accepts todos as props
 * Can work in controlled mode (with props) or uncontrolled mode (internal state)
 */
const TodoList = ({
  todos: externalTodos,
  onTodoAdd,
  onTodoUpdate,
  onTodoDelete
}) => {
  // Internal state for standalone mode
  const [internalTodos, setInternalTodos] = useState([
    { id: 1, text: 'Learn Module Federation', completed: false },
    { id: 2, text: 'Build a remote app', completed: false },
    { id: 3, text: 'Share components across apps', completed: false },
  ]);
  const [inputValue, setInputValue] = useState('');

  // Use external todos if provided, otherwise use internal state
  const isControlled = externalTodos !== undefined;
  const todos = isControlled ? externalTodos : internalTodos;

  const addTodo = () => {
    if (inputValue.trim()) {
      const newTodo = { id: Date.now(), text: inputValue, completed: false };

      if (isControlled && onTodoAdd) {
        // Controlled mode - notify parent
        onTodoAdd(newTodo);
      } else {
        // Uncontrolled mode - update internal state
        setInternalTodos([...internalTodos, newTodo]);
      }

      setInputValue('');
    }
  };

  const toggleTodo = (id) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    if (isControlled && onTodoUpdate) {
      // Controlled mode - notify parent
      onTodoUpdate(id, { completed: !todo.completed });
    } else {
      // Uncontrolled mode - update internal state
      setInternalTodos(
        internalTodos.map((t) =>
          t.id === id ? { ...t, completed: !t.completed } : t
        )
      );
    }
  };

  const deleteTodo = (id) => {
    if (isControlled && onTodoDelete) {
      // Controlled mode - notify parent
      onTodoDelete(id);
    } else {
      // Uncontrolled mode - update internal state
      setInternalTodos(internalTodos.filter((t) => t.id !== id));
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      addTodo();
    }
  };

  return (
    <div className="todo-container">
      <h2>ToDo List</h2>
      <div className="todo-input-wrapper">
        <input
          type="text"
          className="todo-input"
          placeholder="Add a new task..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        <button className="add-button" onClick={addTodo}>
          Add
        </button>
      </div>
      <ul className="todo-list">
        {todos.map((todo) => (
          <li key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
            <div className="todo-content">
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleTodo(todo.id)}
                className="todo-checkbox"
              />
              <span className="todo-text">{todo.text}</span>
            </div>
            <button className="delete-button" onClick={() => deleteTodo(todo.id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      {todos.length === 0 && (
        <p className="empty-message">No tasks yet. Add one above!</p>
      )}
    </div>
  );
};

export default TodoList;
