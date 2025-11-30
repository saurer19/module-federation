# Host Dashboard - Module Federation

An Angular-based dashboard application that serves as a Module Federation host, integrating remote micro-frontends.

## Overview

This dashboard demonstrates a micro-frontend architecture using Module Federation. It hosts a React-based ToDo application as a remote module, showcasing how different frameworks can work together seamlessly.

## Features

- **Angular 17** with standalone components
- **Native Federation** (esbuild-based)
- Responsive dashboard layout with sidebar navigation
- Multiple pages: Home, ToDo (remote), About
- Modern UI with gradient styling
- Clean and professional design

## Architecture

### Host Application
- **Framework**: Angular 17
- **Port**: 4200
- **Federation**: Native Federation with esbuild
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

The host is configured to consume the remote ToDo application:

### federation.config.js
```javascript
remotes: {
  'remoteTodo': 'http://localhost:3001/remoteEntry.json',
}
```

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
│   │   │   └── about/              # About page
│   │   ├── app.component.*
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── styles.css                  # Global styles
│   └── index.html
├── federation.config.js            # Module Federation config
├── angular.json
└── package.json
```

## Technologies Used

- Angular 17
- TypeScript
- Native Federation
- CSS3
- RxJS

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
- [Module Federation Documentation](https://module-federation.github.io/)
- [Native Federation Documentation](https://www.npmjs.com/package/@angular-architects/native-federation)

## License

MIT
