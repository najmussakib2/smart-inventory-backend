"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductRoutes = void 0;
const express_1 = __importDefault(require("express"));
// import validateRequest from '../../../middlewares/validateRequest';
const auth_1 = __importDefault(require("../../../middlewares/auth"));
const user_constant_1 = require("../../User/user.constant");
const controller_1 = require("./controller");
const router = express_1.default.Router();
router.post('/', (0, auth_1.default)(user_constant_1.USER_ROLE.admin, user_constant_1.USER_ROLE.manager), controller_1.ProductControllers.createProduct);
router.get('/', (0, auth_1.default)(user_constant_1.USER_ROLE.admin, user_constant_1.USER_ROLE.manager), controller_1.ProductControllers.getAllProducts);
router.put('/:id/stock', (0, auth_1.default)(user_constant_1.USER_ROLE.admin, user_constant_1.USER_ROLE.manager), controller_1.ProductControllers.updateProductStock);
router.delete('/:id', (0, auth_1.default)(user_constant_1.USER_ROLE.admin, user_constant_1.USER_ROLE.manager), controller_1.ProductControllers.deleteProduct);
exports.ProductRoutes = router;
