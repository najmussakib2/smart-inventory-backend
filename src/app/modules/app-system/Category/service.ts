import httpStatus from "http-status";
import AppError from "../../../errors/AppError";
import logActivity from "../../../utils/activityLogger";
import { Category } from "./Category.model";
import QueryBuilder from "../../../builder/QueryBuilder";
import { ICategory } from "./interface";

const createCategory = async (name: string, userId: string) => {
    if (!name) throw new AppError(httpStatus.NOT_FOUND, 'Category name is required');
    if (!userId) throw new AppError(httpStatus.NOT_FOUND, 'User ID is required');

    const category = await Category.create({ name, createdBy: userId });
    if (!category) {
        throw new AppError(httpStatus.BAD_REQUEST, 'Failed to create category');
    }
    const logResult = await logActivity('category_created', `Category "${name}" created`, 'category', category._id, userId);
    return { category, logResult };
}

const getAllCategories = async (query: Record<string, unknown>) => {
    const resultQuery = new QueryBuilder(
        Category.find().sort({ name: 1 }),
        query,
    )
        .search(['name'])
        .filter()
        .sort()
        .fields()
        .paginate()
        .limit();

    const result = await resultQuery.modelQuery;
    const meta = await resultQuery.countTotal();
    return { data: result, meta };

}

const updateCategory = async (id: string, data: Partial<ICategory>) => { 
    if (!id) throw new AppError(httpStatus.NOT_FOUND, 'Category ID is required');
    if (!data) throw new AppError(httpStatus.BAD_REQUEST, 'Update data is required');
    const category = await Category.findByIdAndUpdate(id, data, { new: true });
    if (!category) {
        throw new AppError(httpStatus.NOT_FOUND, 'Category not found');
    }
    return category;
}

const deleteCategory = async (id: string) => {
    if (!id) throw new AppError(httpStatus.NOT_FOUND, 'Category ID is required');
    const category = await Category.findByIdAndDelete(id);
    if (!category) {
        throw new AppError(httpStatus.NOT_FOUND, 'Category not found');
    }
    return category;
}

export const CategoryServices = {
    createCategory,
    getAllCategories,
    updateCategory,
    deleteCategory
};