import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { CategoryServices } from "./service";

const createCategory = catchAsync(async (req, res) => {
    const { name } = req.body;
    const result = await CategoryServices.createCategory(name, req.user.userId);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Category created successfully!',
        data: result,
    });
});

const getAllCategories = catchAsync(async (req, res) => {

    const result = await CategoryServices.getAllCategories(req.query);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Categories retrieved successfully!',
        data: result.data,
        meta: result.meta
    });
});

const updateCategory = catchAsync(async (req, res) => {

    const result = await CategoryServices.updateCategory(req.params.id, req.body);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Category updated successfully!',
        data: result,
    });
});

const deleteCategory = catchAsync(async (req, res) => {

    const result = await CategoryServices.deleteCategory(req.params.id);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Category deleted successfully!',
        data: result,
    });
});

export const CategoryControllers = {
    createCategory,
    getAllCategories,
    updateCategory,
    deleteCategory
};