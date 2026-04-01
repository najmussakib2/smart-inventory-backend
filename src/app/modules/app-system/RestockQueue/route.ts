import express from 'express';
// import validateRequest from '../../../middlewares/validateRequest';
import auth from '../../../middlewares/auth';
import { USER_ROLE } from '../../User/user.constant';
import { RestockQueueControllers } from './controller';

const router = express.Router();
  
router.get(
  '/',
  auth(USER_ROLE.admin, USER_ROLE.manager),
  RestockQueueControllers.getRestockQueue
);
  
router.put(
  '/:id/resolve',
  auth(USER_ROLE.admin, USER_ROLE.manager),
  RestockQueueControllers.resolveRestockQueue
);

export const RestockQueueRoutes = router;
