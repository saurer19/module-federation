import React from 'react';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

interface TodoListProps {
  todos?: Todo[];
  onTodoAdd?: (todo: Todo) => void;
  onTodoUpdate?: (id: number, updates: Partial<Todo>) => void;
  onTodoDelete?: (id: number) => void;
}

declare const TodoList: React.FC<TodoListProps>;

export default TodoList;
