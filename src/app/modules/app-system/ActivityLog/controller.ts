import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { ActivityServices } from "./service";

const getActivityLogs = catchAsync(async (req, res) => {

    const result = await ActivityServices.getActivityLogs(req.query);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Activity logs retrieved successfully!',
        data: result.data,
        meta: result.meta
    });
});

export const ActivityControllers = {
    getActivityLogs
};