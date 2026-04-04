"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserValidation = void 0;
const zod_1 = require("zod");
const user_constant_1 = require("./user.constant");
const userValidationSchema = zod_1.z.object({
    pasword: zod_1.z
        .string({
        invalid_type_error: 'Password must be string',
    })
        .max(20, { message: 'Password can not be more than 20 characters' })
        .optional(),
});
const changeStatusValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        status: zod_1.z.enum([...user_constant_1.UserStatus]),
    }),
});
const createUserValidationShema = zod_1.z.object({
    body: zod_1.z.object({
        password: zod_1.z.string().min(1, { message: "Password is required" }),
        userData: zod_1.z.object({
            name: zod_1.z.string().min(1, { message: "Name is required" }),
            email: zod_1.z.string().email({ message: "Invalid email address" }),
            profileImg: zod_1.z.string().url().optional(),
            role: zod_1.z.enum(['admin', 'manager']),
        })
    })
});
exports.UserValidation = {
    userValidationSchema,
    changeStatusValidationSchema,
    createUserValidationShema
};
