# Remote ToDo - Module Federation

A Module Federation remote application built with **TypeScript**, React, TanStack Router, and TanStack Query.

## Features

### Core Features
- ✅ **TypeScript** - Full type safety with strict mode enabled
- ✅ **TanStack Router** - Type-safe routing with file-based routing
- ✅ **TanStack Query** - Server state management with caching and optimistic updates
- ✅ **Module Federation** - Expose components for consumption by host applications
- ✅ **Modern React** - React 18 with hooks and best practices

### Functionality
- View todo list with real-time updates
- Create new todos with validation
- Mark todos as complete/incomplete (optimistic updates)
- Delete todos (optimistic updates)
- Persistent state across navigation
- Loading and error states

## Tech Stack

- **TypeScript 5.9** - Static type checking
- **React 18** - UI library
- **TanStack Router** - Client-side routing
- **TanStack Query** - Async state management
- **Webpack 5** - Module bundler with ts-loader
- **Module Federation** - Micro-frontend architecture
- **CSS3** - Styling

## Project Structure

```
remote-todo/
├── src/
│   ├── components/
│   │   ├── TodoList.jsx          # Original component (still exposed)
│   │   └── TodoList.css
│   ├── pages/
│   │   ├── TodoListPage.jsx      # Main todo list page
│   │   ├── TodoListPage.css
│   │   ├── CreateTodoPage.jsx    # Create new todo page
│   │   └── CreateTodoPage.css
│   ├── routes/
│   │   ├── __root.jsx            # Root route layout
│   │   ├── index.jsx             # Home route (/)
│   │   └── create.jsx            # Create route (/create)
│   ├── hooks/
│   │   └── useTodos.js           # Custom hooks for todo CRUD
│   ├── lib/
│   │   └── queryClient.js        # TanStack Query configuration
│   ├── styles/
│   │   └── app.css               # Global styles
│   ├── routeTree.js              # Route tree configuration
│   └── index.js                  # App entry point
├── webpack.config.js             # Webpack & Module Federation config
└── package.json
```

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

The app will run on `http://localhost:3001`

## Routes

- `/` - Todo list page (view all todos)
- `/create` - Create new todo page

## State Management Pattern

This project follows the **TanStack Query** pattern for server state management:

### Custom Hooks (`src/hooks/useTodos.js`)

```javascript
// Queries
useTodos()          // Fetch all todos
useCreateTodo()     // Create mutation
useUpdateTodo()     // Update mutation (with optimistic updates)
useDeleteTodo()     // Delete mutation (with optimistic updates)
```

### Key Patterns Used

1. **Query Client Configuration**
   - Centralized in `src/lib/queryClient.js`
   - Configured caching and stale times
   - Global error handling

2. **Optimistic Updates**
   - Immediate UI updates before server response
   - Automatic rollback on error
   - Cache invalidation on success

3. **Mutations with Side Effects**
   - `onMutate` - Optimistic update
   - `onError` - Rollback on failure
   - `onSettled` - Invalidate queries

4. **File-Based Routing**
   - Routes defined in `src/routes/`
   - Type-safe navigation with TanStack Router
   - Automatic code splitting

## Module Federation

This app exposes the following module:
- `./TodoList` - The original TodoList component

### Configuration

- **Name**: `remoteTodo`
- **Port**: 3001
- **Remote Entry**: `remoteEntry.js`

### Using in a Host Application

To consume this remote in a host application, add to your webpack config:

```javascript
new ModuleFederationPlugin({
  name: 'host',
  remotes: {
    remoteTodo: 'remoteTodo@http://localhost:3001/remoteEntry.js',
  },
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true },
  },
})
```

Then import the component:

```javascript
const TodoList = React.lazy(() => import('remoteTodo/TodoList'));
```

## Development Tools

The app includes:
- **TanStack Router Devtools** - Route debugging
- **React Query Devtools** - Cache and query inspection
- **Hot Module Replacement** - Fast refresh

## API Simulation

The current implementation uses in-memory storage with simulated async operations. To connect to a real API:

1. Update functions in `src/hooks/useTodos.js`
2. Replace fetch* functions with actual API calls
3. Update mutation functions to call your endpoints

Example:

```javascript
const fetchTodos = async () => {
  const response = await fetch('/api/todos');
  return response.json();
};
```

## Build

To build for production:
```bash
npm run build
```

## Best Practices Implemented

- ✅ Optimistic UI updates for better UX
- ✅ Proper error handling and loading states
- ✅ Query cache invalidation strategy
- ✅ Type-safe routing
- ✅ Component composition
- ✅ Separation of concerns (hooks, components, routes)
- ✅ Modern CSS with responsive design
- ✅ Accessibility considerations

## Future Enhancements

- [ ] Add real backend API
- [ ] Implement authentication
- [ ] Add todo editing inline
- [ ] Add filtering and sorting
- [ ] Add due dates and priorities
- [ ] Persist to localStorage or IndexedDB
- [ ] Add unit and integration tests

## License

MIT
