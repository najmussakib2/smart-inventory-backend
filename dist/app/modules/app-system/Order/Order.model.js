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
exports.Order = void 0;
const mongoose_1 = require("mongoose");
const const_1 = require("./const");
const OrderItemSchema = new mongoose_1.Schema({
    product: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
    },
    productName: {
        type: String,
        required: true,
    },
    quantity: {
        type: Number,
        required: true,
        min: [1, 'Quantity must be at least 1'],
    },
    unitPrice: {
        type: Number,
        required: true,
        min: [0, 'Unit price cannot be negative'],
    },
    subtotal: {
        type: Number,
        required: true,
        min: [0, 'Subtotal cannot be negative'],
    },
}, { _id: false } // no separate _id for embedded items
);
const OrderSchema = new mongoose_1.Schema({
    orderNumber: {
        type: String,
        unique: true,
        // auto-generated before save (see hook below)
    },
    customerName: {
        type: String,
        required: [true, 'Customer name is required'],
        trim: true,
        maxlength: [100, 'Customer name cannot exceed 100 characters'],
    },
    items: {
        type: [OrderItemSchema],
        validate: {
            validator: (items) => items.length > 0,
            message: 'Order must have at least one item',
        },
    },
    totalPrice: {
        type: Number,
        required: true,
        min: [0, 'Total price cannot be negative'],
    },
    status: {
        type: String,
        enum: const_1.OrderStatusEnums,
        default: 'pending',
    },
    createdBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
}, { timestamps: true });
// Auto-generate order number: ORD-YYYYMMDD-XXXX
OrderSchema.pre('save', function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        if (this.isNew) {
            const date = new Date();
            const datePart = date.toISOString().slice(0, 10).replace(/-/g, '');
            const count = yield (0, mongoose_1.model)('Order').countDocuments();
            this.orderNumber = `ORD-${datePart}-${String(count + 1).padStart(4, '0')}`;
        }
        next();
    });
});
// Indexes
OrderSchema.index({ status: 1 });
OrderSchema.index({ createdAt: -1 });
OrderSchema.index({ createdBy: 1 });
OrderSchema.index({ customerName: 'text' });
exports.Order = (0, mongoose_1.model)('Order', OrderSchema);
