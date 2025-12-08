import React from 'react';
import ReactDOM from 'react-dom/client';
import TodoList from './components/TodoList';

/**
 * Web Component wrapper for TodoList React component
 * This allows the React component to be used in any framework (Angular, Vue, vanilla JS)
 */
class TodoListElement extends HTMLElement {
  constructor() {
    super();
    this._todos = [];
    this._onTodoAdd = null;
    this._onTodoUpdate = null;
    this._onTodoDelete = null;
    this._root = null;
  }

  // Observed attributes - triggers attributeChangedCallback when they change
  static get observedAttributes() {
    return ['todos'];
  }

  connectedCallback() {
    // Create shadow DOM for style encapsulation
    const mountPoint = document.createElement('div');
    this.appendChild(mountPoint);

    // Create React root and render
    this._root = ReactDOM.createRoot(mountPoint);
    this.render();
  }

  disconnectedCallback() {
    // Cleanup React root when element is removed
    if (this._root) {
      this._root.unmount();
    }
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'todos' && oldValue !== newValue) {
      try {
        this._todos = JSON.parse(newValue);
        this.render();
      } catch (err) {
        console.error('Failed to parse todos attribute:', err);
      }
    }
  }

  // Setter for todos property (JavaScript property API)
  set todos(value) {
    this._todos = value;
    this.render();
  }

  get todos() {
    return this._todos;
  }

  // Callback setters for events
  set onTodoAdd(callback) {
    this._onTodoAdd = callback;
  }

  set onTodoUpdate(callback) {
    this._onTodoUpdate = callback;
  }

  set onTodoDelete(callback) {
    this._onTodoDelete = callback;
  }

  render() {
    if (!this._root) return;

    this._root.render(
      <TodoList
        todos={this._todos}
        onTodoAdd={(todo) => {
          // Dispatch custom event for Angular to listen to
          this.dispatchEvent(
            new CustomEvent('todoAdd', {
              detail: todo,
              bubbles: true,
              composed: true,
            })
          );
          // Call callback if provided
          if (this._onTodoAdd) {
            this._onTodoAdd(todo);
          }
        }}
        onTodoUpdate={(id, updates) => {
          this.dispatchEvent(
            new CustomEvent('todoUpdate', {
              detail: { id, updates },
              bubbles: true,
              composed: true,
            })
          );
          if (this._onTodoUpdate) {
            this._onTodoUpdate(id, updates);
          }
        }}
        onTodoDelete={(id) => {
          this.dispatchEvent(
            new CustomEvent('todoDelete', {
              detail: { id },
              bubbles: true,
              composed: true,
            })
          );
          if (this._onTodoDelete) {
            this._onTodoDelete(id);
          }
        }}
      />
    );
  }
}

// Register the custom element
if (!customElements.get('todo-list-component')) {
  customElements.define('todo-list-component', TodoListElement);
  console.log('[Web Component] todo-list-component registered successfully');
} else {
  console.log('[Web Component] todo-list-component already registered');
}

export default TodoListElement;
