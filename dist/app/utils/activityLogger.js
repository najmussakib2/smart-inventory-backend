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
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-disable @typescript-eslint/no-explicit-any */
const ActivityLog_model_1 = require("../modules/app-system/ActivityLog/ActivityLog.model");
const logActivity = (action, message, entity, entityId, performedBy) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield ActivityLog_model_1.ActivityLog.create({
            action,
            message,
            entity,
            entityId,
            performedBy,
        });
    }
    catch (err) {
        console.error('Activity log failed:', err);
    }
});
exports.default = logActivity;
