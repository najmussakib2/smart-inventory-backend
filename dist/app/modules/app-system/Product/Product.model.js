"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Product = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const mongoose_1 = require("mongoose");
const ProductSchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: [true, 'Product name is required'],
        trim: true,
        maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    category: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Category',
        required: [true, 'Category is required'],
    },
    price: {
        type: Number,
        required: [true, 'Price is required'],
        min: [0, 'Price cannot be negative'],
    },
    stock: {
        type: Number,
        required: [true, 'Stock quantity is required'],
        min: [0, 'Stock cannot be negative'],
        default: 0,
    },
    minStockThreshold: {
        type: Number,
        required: [true, 'Minimum stock threshold is required'],
        min: [0, 'Threshold cannot be negative'],
        default: 5,
    },
    status: {
        type: String,
        enum: ['active', 'out_of_stock'],
        default: 'active',
    },
    createdBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
}, { timestamps: true });
// Auto-update status when stock changes
ProductSchema.pre('save', function (next) {
    if (this.isModified('stock')) {
        this.status = this.stock === 0 ? 'out_of_stock' : 'active';
    }
    next();
});
// Also handle findOneAndUpdate operations
ProductSchema.pre('findOneAndUpdate', function (next) {
    var _a, _b, _c;
    const update = this.getUpdate();
    if ((update === null || update === void 0 ? void 0 : update.stock) !== undefined || ((_a = update === null || update === void 0 ? void 0 : update.$set) === null || _a === void 0 ? void 0 : _a.stock) !== undefined) {
        const newStock = (_b = update === null || update === void 0 ? void 0 : update.stock) !== null && _b !== void 0 ? _b : (_c = update === null || update === void 0 ? void 0 : update.$set) === null || _c === void 0 ? void 0 : _c.stock;
        const status = newStock === 0 ? 'out_of_stock' : 'active';
        if (update.$set) {
            update.$set.status = status;
        }
        else {
            update.$set = { status };
        }
    }
    next();
});
// Indexes for common queries
ProductSchema.index({ category: 1 });
ProductSchema.index({ status: 1 });
ProductSchema.index({ name: 'text' }); // enables text search
exports.Product = (0, mongoose_1.model)('Product', ProductSchema);
