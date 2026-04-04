"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActivityLog = void 0;
const mongoose_1 = require("mongoose");
const const_1 = require("./const");
const ActivityLogSchema = new mongoose_1.Schema({
    action: {
        type: String,
        enum: const_1.ActivityLogActionEnums,
        required: true,
    },
    message: {
        type: String,
        required: true,
        maxlength: 300,
    },
    entity: {
        type: String,
        enum: const_1.ActivityLogEntityEnums,
        required: true,
    },
    entityId: {
        type: mongoose_1.Schema.Types.ObjectId,
        // no ref — generic, could point to any collection
    },
    performedBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
}, {
    timestamps: { createdAt: true, updatedAt: false }, // logs are immutable
});
ActivityLogSchema.index({ createdAt: -1 });
exports.ActivityLog = (0, mongoose_1.model)('ActivityLog', ActivityLogSchema);
