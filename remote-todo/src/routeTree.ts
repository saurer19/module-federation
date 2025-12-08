import { Route as rootRoute } from './routes/__root';
import { Route as IndexRoute } from './routes/index';
import { Route as CreateRoute } from './routes/create';

export const routeTree = rootRoute.addChildren([
  IndexRoute,
  CreateRoute,
]);
