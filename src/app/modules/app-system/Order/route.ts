import express from 'express';
// import validateRequest from '../../../middlewares/validateRequest';
import auth from '../../../middlewares/auth';
import { USER_ROLE } from '../../User/user.constant';
import { OrderControllers } from './controller';

const router = express.Router();

router.post(
  '/',
  auth(USER_ROLE.admin, USER_ROLE.manager),
  OrderControllers.createOrder
);

router.get(
  '/',
  auth(USER_ROLE.admin, USER_ROLE.manager),
  OrderControllers.getAllOrders
);

router.put(
  '/:id/status',
  auth(USER_ROLE.admin, USER_ROLE.manager),
  OrderControllers.updateOrderStatus
);

router.put(
  '/:id/cancel',
  auth(USER_ROLE.admin, USER_ROLE.manager),
  OrderControllers.cancelOrder
);

export const OrderRoutes = router;
