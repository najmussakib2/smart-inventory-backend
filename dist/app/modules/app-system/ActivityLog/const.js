"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActivityLogEntityEnums = exports.ActivityLogActionEnums = void 0;
exports.ActivityLogActionEnums = [
    'order_created',
    'order_updated',
    'order_cancelled',
    'stock_updated',
    'product_added',
    'product_updated',
    'restock_queued',
    'restock_resolved',
    'category_created',
    'user_login',
    'user_signup',
];
exports.ActivityLogEntityEnums = ['order', 'product', 'category', 'restock', 'user'];
