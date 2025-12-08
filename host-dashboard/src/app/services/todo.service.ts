import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class TodoService {
  private todosSubject = new BehaviorSubject<Todo[]>([
    { id: 1, text: 'Setup Module Federation', completed: true },
    { id: 2, text: 'Create Angular Host', completed: true },
    { id: 3, text: 'Create React Remote', completed: true },
    { id: 4, text: 'Share state between apps', completed: false },
    { id: 5, text: 'Build awesome presentation', completed: false },
  ]);

  public todos$: Observable<Todo[]> = this.todosSubject.asObservable();

  constructor() {
    // Load from localStorage on init
    this.loadPersistedTodos();
  }

  getTodos(): Todo[] {
    return this.todosSubject.value;
  }

  addTodo(todo: Todo): void {
    const currentTodos = this.todosSubject.value;
    const newTodos = [...currentTodos, todo];
    this.todosSubject.next(newTodos);
    this.persistTodos(newTodos);
  }

  updateTodo(id: number, updates: Partial<Omit<Todo, 'id'>>): void {
    const currentTodos = this.todosSubject.value;
    const newTodos = currentTodos.map(todo =>
      todo.id === id ? { ...todo, ...updates } : todo
    );
    this.todosSubject.next(newTodos);
    this.persistTodos(newTodos);
  }

  deleteTodo(id: number): void {
    const currentTodos = this.todosSubject.value;
    const newTodos = currentTodos.filter(todo => todo.id !== id);
    this.todosSubject.next(newTodos);
    this.persistTodos(newTodos);
  }

  clearCompleted(): void {
    const currentTodos = this.todosSubject.value;
    const newTodos = currentTodos.filter(todo => !todo.completed);
    this.todosSubject.next(newTodos);
    this.persistTodos(newTodos);
  }

  private persistTodos(todos: Todo[]): void {
    try {
      localStorage.setItem('mf-todos', JSON.stringify(todos));
    } catch (err) {
      console.error('Failed to persist todos:', err);
    }
  }

  private loadPersistedTodos(): void {
    try {
      const saved = localStorage.getItem('mf-todos');
      if (saved) {
        const todos = JSON.parse(saved);
        this.todosSubject.next(todos);
      }
    } catch (err) {
      console.error('Failed to load persisted todos:', err);
    }
  }
}
