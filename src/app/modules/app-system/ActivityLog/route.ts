import express from 'express';
// import validateRequest from '../../../middlewares/validateRequest';
import auth from '../../../middlewares/auth';
import { USER_ROLE } from '../../User/user.constant';
import { ActivityControllers } from './controller';

const router = express.Router();

router.get(
  '/',
  auth(USER_ROLE.admin, USER_ROLE.manager),
  ActivityControllers.getActivityLogs
);

export const ActivityRoutes = router;
