/**
 * Represents a single todo item
 */
export interface Todo {
  /** Unique identifier for the todo */
  id: number;
  /** The todo task description */
  text: string;
  /** Whether the todo is marked as completed */
  completed: boolean;
}

/**
 * Input type for creating a new todo
 */
export interface CreateTodoInput {
  text: string;
}

/**
 * Input type for updating an existing todo
 */
export interface UpdateTodoInput {
  id: number;
  updates: Partial<Omit<Todo, 'id'>>;
}
