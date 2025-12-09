import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

declare global {
  interface Window {
    remoteTodo: any;
    __webpack_share_scopes__: any;
  }
}

@Component({
  selector: 'app-backend-todo',
  standalone: true,
  imports: [CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './backend-todo.component.html',
  styleUrl: './backend-todo.component.css'
})
export class BackendTodoComponent implements AfterViewInit, OnDestroy {
  @ViewChild('todoContainer', { static: false }) todoContainer!: ElementRef;
  isLoading = true;
  hasError = false;
  errorMessage = '';
  private webComponentElement: any;

  constructor(private authService: AuthService) {}

  async ngAfterViewInit() {
    try {
      console.log('[Angular] Starting to load remote backend todo module...');

      // Initialize webpack share scope if not exists
      if (!window.__webpack_share_scopes__) {
        window.__webpack_share_scopes__ = { default: {} };
      }

      // Load the remote entry script and import the web component
      await this.loadAndInitializeRemote();

      console.log('[Angular] Creating backend web component element...');
      // Create the web component
      this.webComponentElement = document.createElement('todo-list-backend-component');

      // Set backend URL as attribute
      this.webComponentElement.setAttribute('backend-url', 'http://localhost:5000/api/todos');

      // Set todo-specific token if available
      const todoToken = this.authService.getTodoToken();
      if (todoToken) {
        console.log('[Angular] Setting todo token for backend todo component');
        this.webComponentElement.setAttribute('auth-token', todoToken);
      } else {
        console.warn('[Angular] No todo token available - backend requests may fail');
      }

      console.log('[Angular] Appending web component to container...');
      // Append to container
      this.todoContainer.nativeElement.appendChild(this.webComponentElement);

      this.isLoading = false;
      console.log('[Angular] Backend web component loaded and rendered successfully!');
    } catch (error) {
      console.error('[Angular] Error loading remote backend module:', error);
      this.hasError = true;
      this.errorMessage = 'Failed to load the Backend ToDo application. Please ensure the remote is running on port 3001 and Express backend on port 5000.';
      this.isLoading = false;
    }
  }

  private async loadAndInitializeRemote(): Promise<void> {
    // Step 1: Load the remote entry script
    await this.loadRemoteScript();

    // Step 2: Wait for remoteTodo container to be available
    await this.waitForContainer();

    // Step 3: Initialize the container
    await this.initializeContainer();

    // Step 4: Load the web component module
    await this.loadWebComponentModule();

    // Step 5: Wait for custom element registration
    await this.waitForCustomElement();
  }

  private loadRemoteScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      const existingScript = document.querySelector('script[src="http://localhost:3001/remoteEntry.js"]');
      if (existingScript) {
        console.log('[Angular] Remote script already exists');
        resolve();
        return;
      }

      console.log('[Angular] Loading remote entry script...');
      const script = document.createElement('script');
      script.src = 'http://localhost:3001/remoteEntry.js';
      script.type = 'text/javascript';

      script.onload = () => {
        console.log('[Angular] Remote script loaded');
        resolve();
      };

      script.onerror = () => {
        reject(new Error('Failed to load remote script'));
      };

      document.head.appendChild(script);
    });
  }

  private waitForContainer(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (window.remoteTodo) {
        console.log('[Angular] Container already available');
        resolve();
        return;
      }

      console.log('[Angular] Waiting for remoteTodo container...');
      let attempts = 0;
      const maxAttempts = 100;

      const checkInterval = setInterval(() => {
        attempts++;
        if (window.remoteTodo) {
          console.log('[Angular] Container now available');
          clearInterval(checkInterval);
          resolve();
        } else if (attempts >= maxAttempts) {
          clearInterval(checkInterval);
          reject(new Error('Timeout waiting for remoteTodo container'));
        }
      }, 50);
    });
  }

  private async initializeContainer(): Promise<void> {
    console.log('[Angular] Initializing container...');
    const shareScope = window.__webpack_share_scopes__.default;
    await window.remoteTodo.init(shareScope);
    console.log('[Angular] Container initialized');
  }

  private async loadWebComponentModule(): Promise<void> {
    console.log('[Angular] Loading TodoListBackendWebComponent module...');
    const factory = await window.remoteTodo.get('./TodoListBackendWebComponent');
    const module = factory();
    console.log('[Angular] Backend module loaded:', module);
  }

  private waitForCustomElement(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (customElements.get('todo-list-backend-component')) {
        console.log('[Angular] Custom element already registered');
        resolve();
        return;
      }

      console.log('[Angular] Waiting for custom element registration...');
      let attempts = 0;
      const maxAttempts = 100;

      const checkInterval = setInterval(() => {
        attempts++;
        if (customElements.get('todo-list-backend-component')) {
          console.log('[Angular] Custom element registered!');
          clearInterval(checkInterval);
          resolve();
        } else if (attempts >= maxAttempts) {
          clearInterval(checkInterval);
          reject(new Error('Timeout waiting for custom element registration'));
        }
      }, 50);
    });
  }

  ngOnDestroy() {
    // No event listeners to clean up for this component
  }
}
