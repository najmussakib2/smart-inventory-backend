"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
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
exports.OrderServices = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const mongoose_1 = __importStar(require("mongoose"));
const activityLogger_1 = __importDefault(require("../../../utils/activityLogger"));
const Product_model_1 = require("../Product/Product.model");
const Order_model_1 = require("./Order.model");
const const_1 = require("../RestockQueue/const");
const QueryBuilder_1 = __importDefault(require("../../../builder/QueryBuilder"));
const AppError_1 = __importDefault(require("../../../errors/AppError"));
const http_status_1 = __importDefault(require("http-status"));
// ← Make sure this is at the top
const createOrder = (data, userId) => __awaiter(void 0, void 0, void 0, function* () {
    console.log('Create Order Data:', data);
    const session = yield mongoose_1.default.startSession();
    session.startTransaction();
    try {
        const { customerName, items } = data;
        if (!items || items.length === 0) {
            throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Order must have at least one item');
        }
        let totalPrice = 0;
        const orderItems = [];
        for (const item of items) {
            const product = yield Product_model_1.Product.findById(item.product).session(session);
            if (!product) {
                throw new AppError_1.default(http_status_1.default.NOT_FOUND, `Product not found: ${item.product}`);
            }
            if (product.status === 'out_of_stock') {
                throw new AppError_1.default(http_status_1.default.BAD_REQUEST, `Product "${product.name}" is currently unavailable`);
            }
            if (product.stock < item.quantity) {
                throw new AppError_1.default(http_status_1.default.BAD_REQUEST, `Only ${product.stock} items available for "${product.name}"`);
            }
            // Prevent duplicate products
            if (orderItems.some(i => i.product.toString() === product._id.toString())) {
                throw new AppError_1.default(http_status_1.default.BAD_REQUEST, `Product "${product.name}" is already added to the order`);
            }
            const subtotal = product.price * item.quantity;
            totalPrice += subtotal;
            orderItems.push({
                product: product._id,
                productName: product.name,
                quantity: item.quantity,
                unitPrice: product.price,
                subtotal
            });
            // Deduct stock
            product.stock -= item.quantity;
            yield product.save({ session });
        }
        const order = yield Order_model_1.Order.create([{
                customerName,
                items: orderItems,
                totalPrice,
                createdBy: userId
            }], { session });
        yield (0, activityLogger_1.default)('order_created', `Order ${order[0].orderNumber} created for ${customerName}`, 'order', order[0]._id, userId);
        // Check low stock and add to restock queue
        for (const item of orderItems) {
            const updatedProduct = yield Product_model_1.Product.findById(item.product).session(session);
            if (updatedProduct && updatedProduct.stock < updatedProduct.minStockThreshold) {
                yield (0, const_1.addToRestockQueue)(updatedProduct, session);
            }
        }
        yield session.commitTransaction();
        return order[0];
    }
    catch (error) {
        yield session.abortTransaction();
        console.error('Order creation error:', error); // ← Very helpful for debugging
        throw error;
    }
    finally {
        session.endSession();
    }
});
const getAllOrders = (user, query) => __awaiter(void 0, void 0, void 0, function* () {
    const { status, startDate, endDate } = query;
    const filter = {};
    if (status)
        filter.status = status;
    if (startDate || endDate) {
        filter.createdAt = {};
        if (startDate) {
            filter.createdAt.$gte = new Date(startDate);
        }
        if (endDate) {
            filter.createdAt.$lte = new Date(endDate);
        }
    }
    const resultQuery = new QueryBuilder_1.default(Order_model_1.Order.find(filter).populate('createdBy', 'name').sort({ createdAt: -1 }), query)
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
const updateOrderStatus = (user, id, data) => __awaiter(void 0, void 0, void 0, function* () {
    const { status } = data;
    const order = yield Order_model_1.Order.findByIdAndUpdate(id, { status }, { new: true });
    if (!order)
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Order not found');
    yield (0, activityLogger_1.default)('order_updated', `Order ${order.orderNumber} marked as ${status}`, 'order', order._id, user.userId);
    return order;
});
const cancelOrder = (user, id) => __awaiter(void 0, void 0, void 0, function* () {
    const session = yield (0, mongoose_1.startSession)();
    session.startTransaction();
    try {
        const order = yield Order_model_1.Order.findById(id).session(session);
        if (!order || order.status === 'cancelled') {
            throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Order not found or already cancelled');
        }
        for (const item of order.items) {
            yield Product_model_1.Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } }, { session });
        }
        order.status = 'cancelled';
        yield order.save({ session });
        yield (0, activityLogger_1.default)('order_cancelled', `Order ${order.orderNumber} cancelled`, 'order', order._id, user.userId);
        yield session.commitTransaction();
        return order;
    }
    catch (error) {
        yield session.abortTransaction();
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, error.message);
    }
    finally {
        session.endSession();
    }
});
exports.OrderServices = {
    createOrder,
    getAllOrders,
    updateOrderStatus,
    cancelOrder
};
