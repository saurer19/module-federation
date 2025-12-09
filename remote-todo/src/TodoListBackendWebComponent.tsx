import React from 'react';
import ReactDOM from 'react-dom/client';
import TodoListBackend from './components/TodoListBackend';

/**
 * Web Component wrapper for TodoListBackend React component
 * This component fetches todos from an Express backend with JWT authentication
 */
class TodoListBackendElement extends HTMLElement {
  private _root: ReactDOM.Root | null = null;
  private _backendUrl: string = 'http://localhost:5000/api/todos';
  private _authToken: string = '';

  constructor() {
    super();
  }

  static get observedAttributes() {
    return ['backend-url', 'auth-token'];
  }

  connectedCallback() {
    const mountPoint = document.createElement('div');
    this.appendChild(mountPoint);

    this._root = ReactDOM.createRoot(mountPoint);
    this.render();

    console.log('[Web Component] todo-list-backend-component connected');
  }

  disconnectedCallback() {
    if (this._root) {
      this._root.unmount();
    }
    console.log('[Web Component] todo-list-backend-component disconnected');
  }

  attributeChangedCallback(name: string, oldValue: string, newValue: string) {
    if (oldValue === newValue) return;

    if (name === 'backend-url') {
      this._backendUrl = newValue;
      this.render();
    } else if (name === 'auth-token') {
      this._authToken = newValue;
      this.render();
    }
  }

  set backendUrl(value: string) {
    this._backendUrl = value;
    this.render();
  }

  get backendUrl(): string {
    return this._backendUrl;
  }

  set authToken(value: string) {
    this._authToken = value;
    this.render();
  }

  get authToken(): string {
    return this._authToken;
  }

  render() {
    if (!this._root) return;

    this._root.render(
      <React.StrictMode>
        <TodoListBackend
          backendUrl={this._backendUrl}
          authToken={this._authToken}
        />
      </React.StrictMode>
    );
  }
}

// Register the custom element
if (!customElements.get('todo-list-backend-component')) {
  customElements.define('todo-list-backend-component', TodoListBackendElement);
  console.log('[Web Component] todo-list-backend-component registered successfully');
} else {
  console.log('[Web Component] todo-list-backend-component already registered');
}

export default TodoListBackendElement;
