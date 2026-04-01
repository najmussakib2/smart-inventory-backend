import express from 'express';
// import validateRequest from '../../../middlewares/validateRequest';
import auth from '../../../middlewares/auth';
import { USER_ROLE } from '../../User/user.constant';
import { ProductControllers } from './controller';

const router = express.Router();

router.post(
  '/',
  auth(USER_ROLE.admin, USER_ROLE.manager),
  ProductControllers.createProduct
);

router.get(
  '/',
  auth(USER_ROLE.admin, USER_ROLE.manager),
  ProductControllers.getAllProducts
);

router.put(
  '/:id/stock',
  auth(USER_ROLE.admin, USER_ROLE.manager),
  ProductControllers.updateProductStock
);
router.delete(
  '/:id',
  auth(USER_ROLE.admin, USER_ROLE.manager),
  ProductControllers.deleteProduct
);

export const ProductRoutes = router;
