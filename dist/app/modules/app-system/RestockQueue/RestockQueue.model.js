"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RestockQueue = void 0;
/* eslint-disable no-unused-vars */
const mongoose_1 = require("mongoose");
const const_1 = require("./const");
const RestockQueueSchema = new mongoose_1.Schema({
    product: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
        unique: true, // one active entry per product at a time
    },
    currentStock: {
        type: Number,
        required: true,
        min: 0,
    },
    threshold: {
        type: Number,
        required: true,
        min: 0,
    },
    priority: {
        type: String,
        enum: const_1.RestockPriorityEnums,
        required: true,
    },
    resolved: {
        type: Boolean,
        default: false,
    },
    resolvedAt: {
        type: Date,
    },
}, { timestamps: true });
// Priority logic based on stock vs threshold ratio:
//   stock === 0              → high
//   stock <= threshold / 2   → medium
//   stock < threshold        → low
RestockQueueSchema.statics.computePriority = function (stock, threshold) {
    if (stock === 0)
        return 'high';
    if (stock <= Math.floor(threshold / 2))
        return 'medium';
    return 'low';
};
// Sort unresolved items: high → medium → low, then by lowest stock
RestockQueueSchema.index({ resolved: 1, priority: 1, currentStock: 1 });
exports.RestockQueue = (0, mongoose_1.model)('RestockQueue', RestockQueueSchema);
