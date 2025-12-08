import { createRoute } from '@tanstack/react-router';
import { Route as rootRoute } from './__root';
import CreateTodoPage from '../pages/CreateTodoPage';

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/create',
  component: CreateTodoPage,
});
