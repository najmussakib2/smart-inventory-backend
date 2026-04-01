import httpStatus from "http-status";
import QueryBuilder from "../../../builder/QueryBuilder";
import AppError from "../../../errors/AppError";
import { RestockQueue } from "./RestockQueue.model";

const getRestockQueue = async (query: Record<string, unknown>) => {
    const resultQuery = new QueryBuilder(
        RestockQueue.find({ resolved: false })
        .populate('product', 'name stock minStockThreshold')
        .sort({ priority: 1, currentStock: 1 }), // high → low, then lowest stock first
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

const resolveRestockQueue = async (id:string) => {
    if (!id) throw new AppError(httpStatus.NOT_FOUND, 'Queue item ID is required');
    const queueItem = await RestockQueue.findByIdAndUpdate(
        id,
        { resolved: true, resolvedAt: new Date() },
        { new: true }
    );
    if (!queueItem) throw new AppError(httpStatus.NOT_FOUND, 'Queue item not found');
    return queueItem;
}

export const StockQueueServices = {
    getRestockQueue,
    resolveRestockQueue
};