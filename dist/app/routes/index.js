"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_route_1 = require("../modules/Auth/auth.route");
const user_route_1 = require("../modules/User/user.route");
const route_1 = require("../modules/app-system/ActivityLog/route");
const route_2 = require("../modules/app-system/Category/route");
const route_3 = require("../modules/app-system/Order/route");
const route_4 = require("../modules/app-system/Product/route");
const route_5 = require("../modules/app-system/RestockQueue/route");
const router = (0, express_1.Router)();
const moduleRoutes = [
    {
        path: '/users',
        route: user_route_1.UserRoutes,
    },
    {
        path: '/auth',
        route: auth_route_1.AuthRoutes,
    },
    //App System routes
    {
        path: '/activities',
        route: route_1.ActivityRoutes,
    },
    {
        path: '/categories',
        route: route_2.CategoryRoutes,
    },
    {
        path: '/orders',
        route: route_3.OrderRoutes,
    },
    {
        path: '/products',
        route: route_4.ProductRoutes,
    },
    {
        path: '/stockQueues',
        route: route_5.RestockQueueRoutes,
    },
];
moduleRoutes.forEach((route) => router.use(route.path, route.route));
exports.default = router;
