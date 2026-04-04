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
exports.ActivityServices = void 0;
const QueryBuilder_1 = __importDefault(require("../../../builder/QueryBuilder"));
const ActivityLog_model_1 = require("./ActivityLog.model");
const getActivityLogs = (query) => __awaiter(void 0, void 0, void 0, function* () {
    const resultQuery = new QueryBuilder_1.default(ActivityLog_model_1.ActivityLog.find().populate('performedBy', 'name').sort({ createdAt: -1 }), query)
        .search(['action', 'message', 'entity'])
        .filter()
        .sort()
        .fields()
        .paginate()
        .limit();
    const result = yield resultQuery.modelQuery;
    const meta = yield resultQuery.countTotal();
    return { data: result, meta };
});
exports.ActivityServices = {
    getActivityLogs,
};
