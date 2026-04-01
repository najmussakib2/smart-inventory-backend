import { Router } from 'express';
import { AuthRoutes } from '../modules/Auth/auth.route';
import { UserRoutes } from '../modules/User/user.route';
import { ActivityRoutes } from '../modules/app-system/ActivityLog/route';
import { CategoryRoutes } from '../modules/app-system/Category/route';
import { OrderRoutes } from '../modules/app-system/Order/route';
import { ProductRoutes } from '../modules/app-system/Product/route';
import { RestockQueueRoutes } from '../modules/app-system/RestockQueue/route';

const router = Router();

const moduleRoutes = [
  {
    path: '/users',
    route: UserRoutes,
  },
  {
    path: '/auth',
    route: AuthRoutes,
  },
  
  //App System routes
  
  {
    path: '/activities',
    route: ActivityRoutes,
  },
  {
    path: '/categories',
    route: CategoryRoutes,
  },
  {
    path: '/orders',
    route: OrderRoutes,
  },
  {
    path: '/products',
    route: ProductRoutes,
  },
  {
    path: '/stockQueues',
    route: RestockQueueRoutes,
  },

];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
