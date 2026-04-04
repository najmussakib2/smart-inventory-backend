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
exports.StockQueueServices = void 0;
const http_status_1 = __importDefault(require("http-status"));
const QueryBuilder_1 = __importDefault(require("../../../builder/QueryBuilder"));
const AppError_1 = __importDefault(require("../../../errors/AppError"));
const RestockQueue_model_1 = require("./RestockQueue.model");
const getRestockQueue = (query) => __awaiter(void 0, void 0, void 0, function* () {
    const resultQuery = new QueryBuilder_1.default(RestockQueue_model_1.RestockQueue.find({ resolved: false })
        .populate('product', 'name stock minStockThreshold')
        .sort({ priority: 1, currentStock: 1 }), // high → low, then lowest stock first
    query)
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
const resolveRestockQueue = (id) => __awaiter(void 0, void 0, void 0, function* () {
    if (!id)
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Queue item ID is required');
    const queueItem = yield RestockQueue_model_1.RestockQueue.findByIdAndUpdate(id, { resolved: true, resolvedAt: new Date() }, { new: true });
    if (!queueItem)
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Queue item not found');
    return queueItem;
});
exports.StockQueueServices = {
    getRestockQueue,
    resolveRestockQueue
};
