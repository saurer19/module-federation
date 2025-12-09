# Module Federation Demo

A complete Module Federation implementation showcasing micro-frontend architecture with Angular (host) and React (remote).

## Project Overview

This repository demonstrates a real-world Module Federation setup where:
- **Host Application**: Angular 17 dashboard (port 4200)
- **Remote Application**: React 18 ToDo app (port 3001)

The host application integrates the remote React component seamlessly, allowing both applications to be developed, tested, and deployed independently.

## Architecture

This project demonstrates a modern cross-framework integration using **Web Components** as the bridge between Angular (host) and React (remote):

```
┌───────────────────────────────────────────────────────┐
│         Host Dashboard (Angular)                      │
│              Port: 4200                               │
│  ┌────────────────────────────────────────────────┐  │
│  │  TodoService (Single Source of Truth)          │  │
│  │  - Manages todo state with RxJS BehaviorSubject│  │
│  │  - Persists to localStorage                    │  │
│  └────────────────────────────────────────────────┘  │
│                        │ todos as props              │
│                        ▼                              │
│  ┌────────────────────────────────────────────────┐  │
│  │  <todo-list-component> (Web Component)         │  │
│  │  ┌──────────────────────────────────────────┐  │  │
│  │  │  React TodoList (Controlled Component)   │  │  │
│  │  │  - Receives todos via props              │  │  │
│  │  │  - Emits events via CustomEvent API      │  │  │
│  │  └──────────────────────────────────────────┘  │  │
│  └────────────────────────────────────────────────┘  │
│                        │ CustomEvents                │
│                        ▼                              │
│  ┌────────────────────────────────────────────────┐  │
│  │  Event Handlers                                │  │
│  │  - todoAdd → TodoService.addTodo()             │  │
│  │  - todoUpdate → TodoService.updateTodo()       │  │
│  │  - todoDelete → TodoService.deleteTodo()       │  │
│  └────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────┘
                    ▲
                    │ Dynamic Script Loading
                    │ (Webpack Module Federation)
                    ▼
┌───────────────────────────────────────────────────────┐
│      Remote ToDo App (React)                          │
│              Port: 3001                               │
│  ┌────────────────────────────────────────────────┐  │
│  │  TodoListWebComponent.jsx                      │  │
│  │  - Wraps React component as Web Component      │  │
│  │  - Registers <todo-list-component>             │  │
│  │  - Exposed via Module Federation               │  │
│  └────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────┐  │
│  │  TodoList.jsx (Controlled Component)           │  │
│  │  - Framework-agnostic React component          │  │
│  │  - TanStack Query for data management          │  │
│  │  - TanStack Router for routing                 │  │
│  └────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────┘
```

**Key Points:**
- Angular host manages state via `TodoService`
- React remote receives todos as props (controlled component pattern)
- Web Components provide framework-agnostic interface
- Events flow up via CustomEvent API
- Props flow down from Angular to React

## Projects

### 1. host-dashboard (Angular)
Module Federation host application with:
- Angular 17 with standalone components
- Native Federation (esbuild) for Angular-to-Angular federation
- TodoService for state management (RxJS BehaviorSubject)
- Dynamic script loading for Webpack remotes
- Dashboard layout with sidebar navigation
- Three pages: Home, ToDo, About

**Location**: `./host-dashboard/`

### 2. remote-todo (React)
Module Federation remote application with:
- React 18 with TypeScript
- Webpack Module Federation
- TanStack Router for routing
- TanStack Query for data management
- Web Component wrapper for framework-agnostic integration
- TodoList as controlled component
- Exposed as `remoteTodo/TodoListWebComponent`

**Location**: `./remote-todo/`

## Quick Start

### Option 1: Run Both Applications

**Terminal 1 - Start Remote (React):**
```bash
cd remote-todo
npm install
npm start
```
Remote will run on http://localhost:3001

**Terminal 2 - Start Host (Angular):**
```bash
cd host-dashboard
npm install
npm start
```
Host will run on http://localhost:4200

### Option 2: Run Individually

**Remote only:**
```bash
cd remote-todo
npm install
npm start
```

**Host only:**
```bash
cd host-dashboard
npm install
npm start
```

## Features

### Module Federation Benefits Demonstrated

1. **Technology Independence**
   - Mix Angular and React in the same application
   - Each team can choose their preferred framework

2. **Independent Deployment**
   - Deploy remote and host separately
   - Update remote without redeploying host

3. **Shared Dependencies**
   - React shared between host and remote
   - Efficient bundle sizes

4. **Runtime Integration**
   - Components loaded dynamically at runtime
   - No build-time coupling

## Technical Details

### Host Configuration (Angular)

The Angular host uses **dynamic script loading** rather than static remote configuration, because Native Federation (esbuild) and Webpack Module Federation are incompatible in the config file.

```typescript
// host-dashboard/src/app/pages/todo/todo.component.ts
private async loadAndInitializeRemote(): Promise<void> {
  // 1. Load remote entry script
  await this.loadRemoteScript(); // Loads http://localhost:3001/remoteEntry.js

  // 2. Wait for container to be available
  await this.waitForContainer(); // window.remoteTodo

  // 3. Initialize with shared scope
  await window.remoteTodo.init(window.__webpack_share_scopes__.default);

  // 4. Load and execute the module (triggers web component registration)
  const factory = await window.remoteTodo.get('./TodoListWebComponent');
  factory();

  // 5. Wait for custom element registration
  await this.waitForCustomElement(); // customElements.get('todo-list-component')
}
```

State management via Angular service:
```typescript
// host-dashboard/src/app/services/todo.service.ts
@Injectable({ providedIn: 'root' })
export class TodoService {
  private todosSubject = new BehaviorSubject<Todo[]>([]);
  public todos$ = this.todosSubject.asObservable();

  addTodo(todo: Todo): void {
    const newTodos = [...this.todosSubject.value, todo];
    this.todosSubject.next(newTodos);
  }
}
```

### Remote Configuration (React)

Web Component wrapper:
```javascript
// remote-todo/webpack.config.js
new ModuleFederationPlugin({
  name: 'remoteTodo',
  filename: 'remoteEntry.js',
  exposes: {
    './TodoListWebComponent': './src/TodoListWebComponent',
  },
})
```

```jsx
// remote-todo/src/TodoListWebComponent.jsx
class TodoListElement extends HTMLElement {
  connectedCallback() {
    this._root = createRoot(this);
    this.render();
  }

  set todos(value) {
    this._todos = value;
    this.render();
  }

  render() {
    this._root.render(
      <TodoList
        todos={this._todos}
        onTodoAdd={(todo) => this.dispatchEvent(new CustomEvent('todoAdd', { detail: todo }))}
      />
    );
  }
}

customElements.define('todo-list-component', TodoListElement);
```

## Project Structure

```
Module Federation/
├── host-dashboard/                    # Angular host application
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   │   └── dashboard/
│   │   │   ├── services/
│   │   │   │   └── todo.service.ts    # State management
│   │   │   └── pages/
│   │   │       ├── home/
│   │   │       ├── todo/              # Integrates remote via Web Component
│   │   │       │   ├── todo.component.ts
│   │   │       │   └── todo.component.html
│   │   │       └── about/
│   │   ├── main.ts                    # initFederation()
│   │   └── styles.css
│   ├── federation.config.js           # Native Federation config
│   └── package.json
│
├── remote-todo/                       # React remote application
│   ├── src/
│   │   ├── components/
│   │   │   ├── TodoList.jsx           # Controlled component
│   │   │   └── TodoList.css
│   │   ├── hooks/
│   │   │   └── useTodos.ts            # TanStack Query hooks
│   │   ├── pages/
│   │   │   ├── TodoListPage.tsx
│   │   │   └── CreateTodoPage.tsx
│   │   ├── routes/                    # TanStack Router
│   │   │   ├── __root.tsx
│   │   │   ├── index.tsx
│   │   │   └── create.tsx
│   │   ├── types/
│   │   │   └── todo.ts
│   │   ├── TodoListWebComponent.jsx   # Web Component wrapper
│   │   ├── bootstrap.tsx              # Entry point
│   │   └── index.js                   # Import bootstrap
│   ├── webpack.config.js              # Module Federation config
│   ├── tsconfig.json
│   └── package.json
│
├── PRESENTATION.md                    # 10-min presentation guide
├── WEB_COMPONENT_ARCHITECTURE.md      # Architecture docs
├── IMPLEMENTATION_NOTES.md            # Why dynamic loading
├── TROUBLESHOOTING.md                 # Debug guide
└── README.md                          # This file
```

## Technologies Used

### Host Dashboard
- Angular 17 (standalone components)
- TypeScript
- Native Federation (esbuild)
- RxJS (BehaviorSubject for state)
- Web Components API (consumer)

### Remote ToDo
- React 18
- TypeScript
- Webpack 5 Module Federation
- TanStack Router (routing)
- TanStack Query (data management)
- Web Components API (custom element registration)

## Development Workflow

1. **Start Remote First**: Always start the remote application first
2. **Start Host**: Then start the host application
3. **Navigate**: Go to http://localhost:4200
4. **Test Federation**: Click on "ToDo List" in the sidebar to see the remote component

## Common Issues & Solutions

### Remote Not Loading
- Ensure remote-todo is running on port 3001
- Check browser console for CORS errors
- Verify remoteEntry.js is accessible at http://localhost:3001/remoteEntry.js

### Port Conflicts
```bash
# Change host port
cd host-dashboard
ng serve --port 4201

# Change remote port (update webpack.config.js port to 3002)
cd remote-todo
# Edit webpack.config.js devServer.port
npm start
```

### Module Not Found
- Run `npm install` in both projects
- Clear node_modules and reinstall
- Check federation.config.js and webpack.config.js

## 🎤 Presentation Materials

This project includes comprehensive documentation for creating a 10-minute Module Federation presentation:

- **[PRESENTATION.md](./PRESENTATION.md)** - Complete live coding presentation guide with 10-minute flow, demo scripts, and Q&A preparation
- **[WEB_COMPONENT_ARCHITECTURE.md](./WEB_COMPONENT_ARCHITECTURE.md)** - Detailed explanation of the Web Component integration pattern
- **[IMPLEMENTATION_NOTES.md](./IMPLEMENTATION_NOTES.md)** - Why we use dynamic script loading instead of static remote configuration
- **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** - Debug guide for common Module Federation issues

### Presentation Title Suggestions
1. "Cross-Framework Module Federation: Angular + React via Web Components"
2. "Beyond Monoliths: Scaling Teams with Module Federation"
3. "Framework-Agnostic Micro-Frontends with Web Components"
4. "Module Federation: Bridging Angular and React at Runtime"

## Next Steps

- [ ] Add more remote applications
- [ ] Implement authentication across federated apps
- [ ] Add E2E tests for federated setup
- [ ] Add error boundaries for resilience
- [ ] Implement loading states and fallbacks

## Resources

### Official Documentation
- [Module Federation Documentation](https://module-federation.github.io/)
- [Angular Native Federation](https://www.npmjs.com/package/@angular-architects/native-federation)
- [Webpack Module Federation](https://webpack.js.org/concepts/module-federation/)
- [Web Components](https://developer.mozilla.org/en-US/docs/Web/Web_Components)
- [TanStack Router](https://tanstack.com/router)
- [TanStack Query](https://tanstack.com/query)

### Project Documentation
- [PRESENTATION.md](./PRESENTATION.md) - Complete presentation guide
- [WEB_COMPONENT_ARCHITECTURE.md](./WEB_COMPONENT_ARCHITECTURE.md) - Architecture details
- [IMPLEMENTATION_NOTES.md](./IMPLEMENTATION_NOTES.md) - Technical implementation notes
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - Debug and troubleshooting guide

## License

MIT
