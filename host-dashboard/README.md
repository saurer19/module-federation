# Host Dashboard - Module Federation

An Angular-based dashboard application that serves as a Module Federation host, integrating remote micro-frontends.

## Overview

This dashboard demonstrates a micro-frontend architecture using Module Federation. It hosts a React-based ToDo application as a remote module, showcasing how different frameworks can work together seamlessly.

## Features

- **Angular 17** with standalone components
- **Webpack Module Federation** integration
- Responsive dashboard layout with sidebar navigation
- Multiple pages: Home, ToDo (remote), Backend ToDo, About
- JWT Authentication with Express backend
- Modern UI with gradient styling
- Clean and professional design

## Architecture

### Host Application
- **Framework**: Angular 17
- **Port**: 4200
- **Federation**: Webpack Module Federation (dynamic loading)
- **Role**: Main shell and navigation

### Remote Application
- **Name**: remote-todo
- **Framework**: React 18
- **Port**: 3001
- **Federation**: Webpack Module Federation
- **Exposed Module**: `./TodoList` component

## Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
# or
ng serve
```

3. Open your browser and navigate to `http://localhost:4200`

## Module Federation Setup

The host dynamically loads the remote ToDo application using Webpack Module Federation:

- Remote modules are loaded via script tags at runtime
- The `remoteTodo` container is initialized with Webpack's share scope
- Web components are registered and embedded in Angular components
- No static federation configuration required

## Running with Remote

To see the full Module Federation in action:

1. **Start the remote application** (in a separate terminal):
```bash
cd ../remote-todo
npm install
npm start
```

2. **Start the host application**:
```bash
npm start
```

3. Navigate to the **ToDo** page in the dashboard to see the remote React application integrated

## Pages

### Home
- Welcome page with feature cards
- Overview of Module Federation capabilities
- Project highlights

### ToDo
- Embeds the remote React ToDo application
- Demonstrates cross-framework integration
- Live remote module loading

### About
- Project information
- Architecture details
- Technology stack overview

## Project Structure

```
host-dashboard/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   └── dashboard/          # Main dashboard shell
│   │   ├── pages/
│   │   │   ├── home/               # Home page
│   │   │   ├── todo/               # Remote ToDo integration
│   │   │   ├── backend-todo/       # Backend-connected ToDo
│   │   │   └── about/              # About page
│   │   ├── services/
│   │   │   ├── auth.service.ts     # JWT authentication
│   │   │   └── todo.service.ts     # Todo state management
│   │   ├── app.component.*
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── styles.css                  # Global styles
│   └── index.html
├── angular.json
└── package.json
```

## Technologies Used

- Angular 17
- TypeScript
- Webpack Module Federation
- CSS3
- RxJS
- JWT Authentication

## Development

### Generate Components
```bash
ng generate component components/component-name
```

### Generate Pages
```bash
ng generate component pages/page-name
```

### Build for Production
```bash
ng build
```

The build artifacts will be stored in the `dist/` directory.

## Troubleshooting

### Remote Not Loading
- Ensure the remote-todo application is running on port 3001
- Check the browser console for federation errors
- Verify CORS settings if needed

### Port Already in Use
```bash
ng serve --port 4201
```

## Further Help

- [Angular CLI Documentation](https://angular.io/cli)
- [Webpack Module Federation Documentation](https://webpack.js.org/concepts/module-federation/)
- [Module Federation Examples](https://github.com/module-federation/module-federation-examples)

## License

MIT
