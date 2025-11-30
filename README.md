# Module Federation Demo

A complete Module Federation implementation showcasing micro-frontend architecture with Angular (host) and React (remote).

## Project Overview

This repository demonstrates a real-world Module Federation setup where:
- **Host Application**: Angular 17 dashboard (port 4200)
- **Remote Application**: React 18 ToDo app (port 3001)

The host application integrates the remote React component seamlessly, allowing both applications to be developed, tested, and deployed independently.

## Architecture

```
┌─────────────────────────────────────────────┐
│         Host Dashboard (Angular)            │
│              Port: 4200                     │
│  ┌──────────────────────────────────────┐  │
│  │  Navigation & Shell                  │  │
│  ├──────────────────────────────────────┤  │
│  │  Home Page                           │  │
│  ├──────────────────────────────────────┤  │
│  │  ToDo Page                           │  │
│  │  ┌────────────────────────────────┐  │  │
│  │  │  Remote ToDo (React)           │  │  │
│  │  │  Loaded via Module Federation  │  │  │
│  │  └────────────────────────────────┘  │  │
│  ├──────────────────────────────────────┤  │
│  │  About Page                          │  │
│  └──────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
                    ▲
                    │
         Module Federation
                    │
                    ▼
┌─────────────────────────────────────────────┐
│      Remote ToDo App (React)                │
│              Port: 3001                     │
│  ┌──────────────────────────────────────┐  │
│  │  TodoList Component (Exposed)        │  │
│  │  - Add/Remove/Complete tasks         │  │
│  │  - Standalone React app              │  │
│  └──────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
```

## Projects

### 1. host-dashboard (Angular)
Module Federation host application with:
- Angular 17 with standalone components
- Native Federation (esbuild)
- Dashboard layout with sidebar navigation
- Three pages: Home, ToDo, About
- Consumes the remote-todo application

**Location**: `./host-dashboard/`

### 2. remote-todo (React)
Module Federation remote application with:
- React 18
- Webpack Module Federation
- ToDo list component with full CRUD operations
- Exposed as `remoteTodo/TodoList`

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
```javascript
// federation.config.js
remotes: {
  'remoteTodo': 'http://localhost:3001/remoteEntry.json',
}
```

### Remote Configuration (React)
```javascript
// webpack.config.js
new ModuleFederationPlugin({
  name: 'remoteTodo',
  filename: 'remoteEntry.js',
  exposes: {
    './TodoList': './src/components/TodoList',
  },
})
```

## Project Structure

```
Module Federation/
├── host-dashboard/           # Angular host application
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   │   └── dashboard/
│   │   │   └── pages/
│   │   │       ├── home/
│   │   │       ├── todo/      # Integrates remote
│   │   │       └── about/
│   │   └── styles.css
│   ├── federation.config.js
│   └── package.json
│
├── remote-todo/              # React remote application
│   ├── src/
│   │   ├── components/
│   │   │   ├── TodoList.jsx
│   │   │   └── TodoList.css
│   │   └── index.js
│   ├── webpack.config.js
│   └── package.json
│
└── README.md                 # This file
```

## Technologies Used

### Host Dashboard
- Angular 17
- TypeScript
- Native Federation
- CSS3

### Remote ToDo
- React 18
- JavaScript (ES6+)
- Webpack 5
- Module Federation Plugin
- CSS3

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

## Next Steps

- Add more remote applications
- Implement authentication across federated apps
- Add error boundaries for remote loading failures
- Implement lazy loading strategies
- Add E2E tests for federated setup

## Resources

- [Module Federation Documentation](https://module-federation.github.io/)
- [Angular Module Federation](https://www.npmjs.com/package/@angular-architects/native-federation)
- [Webpack Module Federation](https://webpack.js.org/concepts/module-federation/)
- [Micro-Frontend Architecture](https://micro-frontends.org/)

## License

MIT
