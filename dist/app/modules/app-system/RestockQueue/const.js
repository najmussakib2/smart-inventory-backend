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
exports.addToRestockQueue = exports.RestockPriorityEnums = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const activityLogger_1 = __importDefault(require("../../../utils/activityLogger"));
const RestockQueue_model_1 = require("./RestockQueue.model");
exports.RestockPriorityEnums = ['high', 'medium', 'low'];
function addToRestockQueue(product, session = null // Make session optional with default null
) {
    return __awaiter(this, void 0, void 0, function* () {
        const priority = RestockQueue_model_1.RestockQueue.computePriority(product.stock, product.minStockThreshold);
        const updateOptions = {
            upsert: true,
            new: true, // returns the updated document
        };
        // Add session to options only if it exists
        if (session) {
            updateOptions.session = session;
        }
        yield RestockQueue_model_1.RestockQueue.findOneAndUpdate({ product: product._id }, {
            currentStock: product.stock,
            threshold: product.minStockThreshold,
            priority,
            resolved: false,
            // resolvedAt will remain undefined (or you can explicitly set it to null if needed)
        }, updateOptions);
        yield (0, activityLogger_1.default)('restock_queued', `Product "${product.name}" added to restock queue (${priority})`, 'restock', product._id, product.createdBy);
    });
}
exports.addToRestockQueue = addToRestockQueue;
