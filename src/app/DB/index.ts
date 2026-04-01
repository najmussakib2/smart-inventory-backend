import { USER_ROLE } from '../modules/User/user.constant';
import { User } from '../modules/User/user.model';

const manager = {
  email: 'manager@inventory.com',
  password: 'demo123',
  name: 'manager',
  role: USER_ROLE.manager,
  needsPasswordChange: false,
  status: 'in-progress',
  isDeleted: false,
};
const admin = {
  name: 'admin',
  email: 'admin@inventory.com',
  password: 'admin123',
  needsPasswordChange: false,
  role: USER_ROLE.admin,
  status: 'in-progress',
  isDeleted: false,
};

const seedSuperUser = async () => {

  const isManagerExist = await User.findOne({ role: USER_ROLE.manager });

  if (!isManagerExist) {
    await User.create(manager);
  }

  const isAdminExist = await User.findOne({ role: USER_ROLE.admin });

  if (!isAdminExist) {
    await User.create(admin);
  }
};

export default seedSuperUser;
