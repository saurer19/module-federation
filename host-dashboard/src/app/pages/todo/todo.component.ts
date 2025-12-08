import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TodoService } from '../../services/todo.service';

declare global {
  interface Window {
    remoteTodo: any;
    __webpack_share_scopes__: any;
  }
}

@Component({
  selector: 'app-todo',
  standalone: true,
  imports: [CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './todo.component.html',
  styleUrl: './todo.component.css'
})
export class TodoComponent implements AfterViewInit, OnDestroy {
  @ViewChild('todoContainer', { static: false }) todoContainer!: ElementRef;
  isLoading = true;
  hasError = false;
  errorMessage = '';
  private webComponentElement: any;
  private subscription: any;

  constructor(public todoService: TodoService) {}

  async ngAfterViewInit() {
    try {
      console.log('[Angular] Starting to load remote module...');
      
      // Initialize webpack share scope if not exists (for Module Federation)
      if (!window.__webpack_share_scopes__) {
        window.__webpack_share_scopes__ = { default: {} };
      }

      // Load the remote entry script and import the web component
      await this.loadAndInitializeRemote();
      
      console.log('[Angular] Creating web component element...');
      // Create the web component
      this.webComponentElement = document.createElement('todo-list-component');

      // Pass todos as property
      const initialTodos = this.todoService.getTodos();
      console.log('[Angular] Initial todos:', initialTodos);
      this.webComponentElement.todos = initialTodos;

      // Subscribe to todo changes from service
      this.subscription = this.todoService.todos$.subscribe((todos) => {
        console.log('[Angular] Todos updated, passing to web component:', todos);
        if (this.webComponentElement) {
          this.webComponentElement.todos = todos;
        }
      });

      // Listen to events from web component
      this.webComponentElement.addEventListener('todoAdd', this.handleTodoAdd);
      this.webComponentElement.addEventListener('todoUpdate', this.handleTodoUpdate);
      this.webComponentElement.addEventListener('todoDelete', this.handleTodoDelete);

      console.log('[Angular] Appending web component to container...');
      // Append to container
      this.todoContainer.nativeElement.appendChild(this.webComponentElement);

      this.isLoading = false;
      console.log('[Angular] Web component loaded and rendered successfully!');
    } catch (error) {
      console.error('[Angular] Error loading remote module:', error);
      this.hasError = true;
      this.errorMessage = 'Failed to load the ToDo application. Please ensure the remote is running on port 3001.';
      this.isLoading = false;
    }
  }

  private handleTodoAdd = (event: CustomEvent) => {
    console.log('[Angular] Todo add event received:', event.detail);
    this.todoService.addTodo(event.detail);
  };

  private handleTodoUpdate = (event: CustomEvent) => {
    console.log('[Angular] Todo update event received:', event.detail);
    this.todoService.updateTodo(event.detail.id, event.detail.updates);
  };

  private handleTodoDelete = (event: CustomEvent) => {
    console.log('[Angular] Todo delete event received:', event.detail);
    this.todoService.deleteTodo(event.detail.id);
  };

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
    console.log('[Angular] Loading TodoListWebComponent module...');
    const factory = await window.remoteTodo.get('./TodoListWebComponent');
    const module = factory();
    console.log('[Angular] Module loaded:', module);
  }

  private waitForCustomElement(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (customElements.get('todo-list-component')) {
        console.log('[Angular] Custom element already registered');
        resolve();
        return;
      }

      console.log('[Angular] Waiting for custom element registration...');
      let attempts = 0;
      const maxAttempts = 100;
      
      const checkInterval = setInterval(() => {
        attempts++;
        if (customElements.get('todo-list-component')) {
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
    if (this.subscription) {
      this.subscription.unsubscribe();
    }

    if (this.webComponentElement) {
      this.webComponentElement.removeEventListener('todoAdd', this.handleTodoAdd);
      this.webComponentElement.removeEventListener('todoUpdate', this.handleTodoUpdate);
      this.webComponentElement.removeEventListener('todoDelete', this.handleTodoDelete);
    }
  }
}
