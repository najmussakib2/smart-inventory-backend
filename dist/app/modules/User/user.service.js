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
exports.UserServices = void 0;
/* eslint-disable no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
const http_status_1 = __importDefault(require("http-status"));
const config_1 = __importDefault(require("../../config"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const user_model_1 = require("./user.model");
const auth_utils_1 = require("../Auth/auth.utils");
const sendImageToCloudinary_1 = require("../../utils/sendImageToCloudinary");
const activityLogger_1 = __importDefault(require("../../utils/activityLogger"));
const createUserIntoDB = (file, password, payload) => __awaiter(void 0, void 0, void 0, function* () {
    //if password is not given , use default password
    payload.password = password || config_1.default.default_password;
    try {
        if (file) {
            const imageName = `${payload === null || payload === void 0 ? void 0 : payload.name}-${payload.email}`;
            const path = file === null || file === void 0 ? void 0 : file.path;
            //send image to cloudinary
            const { secure_url } = yield (0, sendImageToCloudinary_1.sendImageToCloudinary)(imageName, path);
            payload.profileImg = secure_url;
        }
        const user = yield user_model_1.User.create(payload); // array
        if (!user) {
            throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Failed to create user');
        }
        yield (0, activityLogger_1.default)('user_login', 'user logged in', 'user', user._id, user._id);
        const jwtPayload = {
            userId: user.id,
            role: user.role,
            name: user.name,
            email: user.email,
        };
        const accessToken = (0, auth_utils_1.createToken)(jwtPayload, config_1.default.jwt_access_secret, config_1.default.jwt_access_expires_in);
        const refreshToken = (0, auth_utils_1.createToken)(jwtPayload, config_1.default.jwt_refresh_secret, config_1.default.jwt_refresh_expires_in);
        return {
            accessToken,
            refreshToken,
            needsPasswordChange: user === null || user === void 0 ? void 0 : user.needsPasswordChange,
        };
    }
    catch (err) {
        throw new Error(err);
    }
});
const getMe = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield user_model_1.User.findOne({ _id: userId });
    return result;
});
const changeStatus = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield user_model_1.User.findByIdAndUpdate(id, payload, {
        new: true,
    });
    return result;
});
exports.UserServices = {
    createUserIntoDB,
    getMe,
    changeStatus,
};
