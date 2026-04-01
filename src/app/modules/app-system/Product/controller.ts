import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { ProductServices } from "./service";

const createProduct = catchAsync(async (req, res) => {

    const result = await ProductServices.createProduct(req.user, req.body);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Product created successfully!',
        data: result,
    });
});

const getAllProducts = catchAsync(async (req, res) => {

    const result = await ProductServices.getAllProducts(req.user, req.query);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Products retrieved successfully!',
        data: result.data,
        meta: result.meta
    });
});

const updateProductStock = catchAsync(async (req, res) => {

    const result = await ProductServices.updateProductStock(req.user, req.params.id, req.body);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Product stock updated successfully!',
        data: result,
    });
});

const deleteProduct = catchAsync(async (req, res) => {

    const result = await ProductServices.deleteProduct(req.user, req.params.id);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Product deleted successfully!',
        data: result,
    });
});

export const ProductControllers = {
    createProduct,
    getAllProducts,
    updateProductStock,
    deleteProduct
};