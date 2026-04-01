/* eslint-disable @typescript-eslint/no-explicit-any */
import { JwtPayload } from "jsonwebtoken";
import logActivity from "../../../utils/activityLogger";
import { Product } from "./Product.model";
import { addToRestockQueue } from "../RestockQueue/const";
import AppError from "../../../errors/AppError";
import httpStatus from "http-status";
import QueryBuilder from "../../../builder/QueryBuilder";
import { RestockQueue } from "../RestockQueue/RestockQueue.model";

const createProduct = async (user: JwtPayload, productData: any) => {

    if (!productData) throw new AppError(httpStatus.NOT_FOUND, 'Product data is required');
    const { name, category, price, stock = 0, minStockThreshold = 5 } = productData;

    const product = await Product.create({
        name,
        category,
        price,
        stock,
        minStockThreshold,
        createdBy: user.userId,
    });

    if (!product) {
        throw new AppError(httpStatus.BAD_REQUEST, 'Failed to create product');
    }
    await logActivity('product_added', `Product "${name}" added`, 'product', product._id, user.userId);

    // Check if needs restock
    if (stock < minStockThreshold) {
        await addToRestockQueue(product);
    }

    return product;
};

const getAllProducts = async (user: JwtPayload, query: Record<string, unknown>) => {
    const { search, category, status } = query;
    const filter: any = {};

    if (search) filter.name = { $regex: search, $options: 'i' };
    if (category) filter.category = category;
    if (status) filter.status = status;

    const resultQuery = new QueryBuilder(
        Product.find(filter).populate('category', 'name').sort({ name: 1 }),
        query,
    )
        .search(['name'])
        .filter()
        .sort()
        .fields()
        .paginate()
        .limit();

    const result = await resultQuery.modelQuery;
    const meta = await resultQuery.countTotal();
    return { data: result, meta };

};

const updateProductStock = async (user: JwtPayload, productId: string, stockData: any) => {
    const { stock } = stockData;
    const product = await Product.findById(productId);

    if (!product) throw new AppError(httpStatus.NOT_FOUND, 'Product not found');

    const oldStock = product.stock;
    product.stock = stock;
    await product.save();

    await logActivity('stock_updated',
        `Stock for "${product.name}" updated from ${oldStock} to ${stock}`,
        'product', product._id, user.userId);

    // Handle restock queue
    if (stock >= product.minStockThreshold) {
        await RestockQueue.findOneAndUpdate(
            { product: product._id, resolved: false },
            { resolved: true, resolvedAt: new Date() }
        );
        await logActivity('restock_resolved', `Restock resolved for "${product.name}"`, 'restock', product._id, user.userId);
    } else if (stock < product.minStockThreshold) {
        await addToRestockQueue(product);
    }

    return product;
};

const deleteProduct = async (user: JwtPayload, productId: string) => {
    const product = await Product.findByIdAndDelete({ _id: productId });
    if (!product) throw new AppError(httpStatus.NOT_FOUND, 'Product not found');
    await logActivity('product_deleted', `Product "${product.name}" deleted`, 'product', product._id, user.userId);
    return product;
};
export const ProductServices = {
    createProduct,
    getAllProducts,
    updateProductStock,
    deleteProduct
};