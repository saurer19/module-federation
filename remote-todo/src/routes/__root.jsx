import { createRootRoute, Outlet } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/router-devtools';
import React from 'react';

export const Route = createRootRoute({
  component: () => (
    <>
      <div className="app-container">
        <header className="app-header">
          <h1>Module Federation - ToDo App</h1>
          <p className="subtitle">Remote React Application</p>
        </header>
        <main>
          <Outlet />
        </main>
      </div>
      <TanStackRouterDevtools />
    </>
  ),
});
