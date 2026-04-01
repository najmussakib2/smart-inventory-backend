import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { OrderServices } from "./service";

const createOrder = catchAsync(async (req, res) => {

    const result = await OrderServices.createOrder(req.body, req.user.userId);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Order created successfully!',
        data: result,
    });
});

const getAllOrders = catchAsync(async (req, res) => {

    const result = await OrderServices.getAllOrders(req.user, req.query);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Orders retrieved successfully!',
        data: result.data,
        meta: result.meta
    });
});

const updateOrderStatus = catchAsync(async (req, res) => {

    const result = await OrderServices.updateOrderStatus(req.user, req.params.id, req.body);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Order status updated successfully!',
        data: result,
    });
});

const cancelOrder = catchAsync(async (req, res) => {

    const result = await OrderServices.cancelOrder(req.user, req.params.id);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Order cancelled successfully!',
        data: result,
    });
});

export const OrderControllers = {
    createOrder,
    getAllOrders,
    updateOrderStatus,
    cancelOrder
};