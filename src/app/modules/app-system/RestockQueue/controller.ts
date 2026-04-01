import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { StockQueueServices } from "./service";

const getRestockQueue = catchAsync(async (req, res) => {

    const result = await StockQueueServices.getRestockQueue(req.query);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Restock queue retrieved successfully!',
        data: result.data,
        meta: result.meta
    });
});

const resolveRestockQueue = catchAsync(async (req, res) => {

    const result = await StockQueueServices.resolveRestockQueue(req.params.id);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Restock queue item resolved successfully!',
        data: result,
    });
});

export const RestockQueueControllers = {
    getRestockQueue,
    resolveRestockQueue
};