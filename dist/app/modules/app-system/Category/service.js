"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoryServices = void 0;
const http_status_1 = __importDefault(require("http-status"));
const AppError_1 = __importDefault(require("../../../errors/AppError"));
const activityLogger_1 = __importDefault(require("../../../utils/activityLogger"));
const Category_model_1 = require("./Category.model");
const QueryBuilder_1 = __importDefault(require("../../../builder/QueryBuilder"));
const createCategory = (name, userId) => __awaiter(void 0, void 0, void 0, function* () {
    if (!name)
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Category name is required');
    if (!userId)
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'User ID is required');
    const category = yield Category_model_1.Category.create({ name, createdBy: userId });
    if (!category) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Failed to create category');
    }
    const logResult = yield (0, activityLogger_1.default)('category_created', `Category "${name}" created`, 'category', category._id, userId);
    return { category, logResult };
});
const getAllCategories = (query) => __awaiter(void 0, void 0, void 0, function* () {
    const resultQuery = new QueryBuilder_1.default(Category_model_1.Category.find().sort({ name: 1 }), query)
        .search(['name'])
        .filter()
        .sort()
        .fields()
        .paginate()
        .limit();
    const result = yield resultQuery.modelQuery;
    const meta = yield resultQuery.countTotal();
    return { data: result, meta };
});
const updateCategory = (id, data) => __awaiter(void 0, void 0, void 0, function* () {
    if (!id)
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Category ID is required');
    if (!data)
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Update data is required');
    const category = yield Category_model_1.Category.findByIdAndUpdate(id, data, { new: true });
    if (!category) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Category not found');
    }
    return category;
});
const deleteCategory = (id) => __awaiter(void 0, void 0, void 0, function* () {
    if (!id)
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Category ID is required');
    const category = yield Category_model_1.Category.findByIdAndDelete(id);
    if (!category) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Category not found');
    }
    return category;
});
exports.CategoryServices = {
    createCategory,
    getAllCategories,
    updateCategory,
    deleteCategory
};
