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
exports.ProductServices = void 0;
const activityLogger_1 = __importDefault(require("../../../utils/activityLogger"));
const Product_model_1 = require("./Product.model");
const const_1 = require("../RestockQueue/const");
const AppError_1 = __importDefault(require("../../../errors/AppError"));
const http_status_1 = __importDefault(require("http-status"));
const QueryBuilder_1 = __importDefault(require("../../../builder/QueryBuilder"));
const RestockQueue_model_1 = require("../RestockQueue/RestockQueue.model");
const createProduct = (user, productData) => __awaiter(void 0, void 0, void 0, function* () {
    if (!productData)
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Product data is required');
    const { name, category, price, stock = 0, minStockThreshold = 5 } = productData;
    const product = yield Product_model_1.Product.create({
        name,
        category,
        price,
        stock,
        minStockThreshold,
        createdBy: user.userId,
    });
    if (!product) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Failed to create product');
    }
    yield (0, activityLogger_1.default)('product_added', `Product "${name}" added`, 'product', product._id, user.userId);
    // Check if needs restock
    if (stock < minStockThreshold) {
        yield (0, const_1.addToRestockQueue)(product);
    }
    return product;
});
const getAllProducts = (user, query) => __awaiter(void 0, void 0, void 0, function* () {
    const { search, category, status } = query;
    const filter = {};
    if (search)
        filter.name = { $regex: search, $options: 'i' };
    if (category)
        filter.category = category;
    if (status)
        filter.status = status;
    const resultQuery = new QueryBuilder_1.default(Product_model_1.Product.find(filter).populate('category', 'name').sort({ name: 1 }), query)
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
const updateProductStock = (user, productId, stockData) => __awaiter(void 0, void 0, void 0, function* () {
    const { stock } = stockData;
    const product = yield Product_model_1.Product.findById(productId);
    if (!product)
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Product not found');
    const oldStock = product.stock;
    product.stock = stock;
    yield product.save();
    yield (0, activityLogger_1.default)('stock_updated', `Stock for "${product.name}" updated from ${oldStock} to ${stock}`, 'product', product._id, user.userId);
    // Handle restock queue
    if (stock >= product.minStockThreshold) {
        yield RestockQueue_model_1.RestockQueue.findOneAndUpdate({ product: product._id, resolved: false }, { resolved: true, resolvedAt: new Date() });
        yield (0, activityLogger_1.default)('restock_resolved', `Restock resolved for "${product.name}"`, 'restock', product._id, user.userId);
    }
    else if (stock < product.minStockThreshold) {
        yield (0, const_1.addToRestockQueue)(product);
    }
    return product;
});
const deleteProduct = (user, productId) => __awaiter(void 0, void 0, void 0, function* () {
    const product = yield Product_model_1.Product.findByIdAndDelete({ _id: productId });
    if (!product)
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Product not found');
    yield (0, activityLogger_1.default)('product_deleted', `Product "${product.name}" deleted`, 'product', product._id, user.userId);
    return product;
});
exports.ProductServices = {
    createProduct,
    getAllProducts,
    updateProductStock,
    deleteProduct
};
