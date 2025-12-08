import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Todo, CreateTodoInput, UpdateTodoInput } from '../types/todo';

// Simulated API calls (in-memory storage)
let todosStore: Todo[] = [
  { id: 1, text: 'Learn Module Federation', completed: false },
  { id: 2, text: 'Build a remote app', completed: false },
  { id: 3, text: 'Share components across apps', completed: false },
];

// API Functions
const fetchTodos = async (): Promise<Todo[]> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 300));
  return [...todosStore];
};

const createTodo = async (newTodo: CreateTodoInput): Promise<Todo> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  const todo: Todo = {
    id: Date.now(),
    text: newTodo.text,
    completed: false,
  };
  todosStore.push(todo);
  return todo;
};

const updateTodo = async ({ id, updates }: UpdateTodoInput): Promise<Todo> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  const index = todosStore.findIndex(todo => todo.id === id);
  if (index !== -1) {
    const existingTodo = todosStore[index]!;
    todosStore[index] = { ...existingTodo, ...updates };
    return todosStore[index]!;
  }
  throw new Error('Todo not found');
};

const deleteTodo = async (id: number): Promise<number> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  todosStore = todosStore.filter(todo => todo.id !== id);
  return id;
};

// Custom Hooks
export const useTodos = () => {
  return useQuery({
    queryKey: ['todos'],
    queryFn: fetchTodos,
  });
};

export const useCreateTodo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTodo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });
};

export const useUpdateTodo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateTodo,
    onMutate: async ({ id, updates }: UpdateTodoInput) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['todos'] });

      // Snapshot previous value
      const previousTodos = queryClient.getQueryData<Todo[]>(['todos']);

      // Optimistically update
      queryClient.setQueryData<Todo[]>(['todos'], (old) =>
        old?.map((todo) => (todo.id === id ? { ...todo, ...updates } : todo)) ?? []
      );

      return { previousTodos };
    },
    onError: (_err, _variables, context) => {
      // Rollback on error
      if (context?.previousTodos) {
        queryClient.setQueryData(['todos'], context.previousTodos);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });
};

export const useDeleteTodo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTodo,
    onMutate: async (id: number) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] });
      const previousTodos = queryClient.getQueryData<Todo[]>(['todos']);

      queryClient.setQueryData<Todo[]>(['todos'], (old) =>
        old?.filter((todo) => todo.id !== id) ?? []
      );

      return { previousTodos };
    },
    onError: (_err, _id, context) => {
      if (context?.previousTodos) {
        queryClient.setQueryData(['todos'], context.previousTodos);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });
};
