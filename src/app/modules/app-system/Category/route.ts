import express from 'express';
// import validateRequest from '../../../middlewares/validateRequest';
import auth from '../../../middlewares/auth';
import { USER_ROLE } from '../../User/user.constant';
import { CategoryControllers } from './controller';

const router = express.Router();

router.post('/', 
  auth(USER_ROLE.admin, USER_ROLE.manager), 
  CategoryControllers.createCategory
);

router.get('/', 
  auth(USER_ROLE.admin, USER_ROLE.manager), 
  CategoryControllers.getAllCategories
);

router.put('/:id',
   auth(USER_ROLE.admin, USER_ROLE.manager), 
   CategoryControllers.updateCategory
);


router.delete('/:id', 
  auth(USER_ROLE.admin, USER_ROLE.manager), 
CategoryControllers.deleteCategory
);

export const CategoryRoutes = router;
