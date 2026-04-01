/* eslint-disable @typescript-eslint/no-explicit-any */
import mongoose, { startSession } from "mongoose";
import logActivity from "../../../utils/activityLogger";
import { Product } from "../Product/Product.model";
import { Order } from "./Order.model";
import { addToRestockQueue } from "../RestockQueue/const";
import QueryBuilder from "../../../builder/QueryBuilder";
import AppError from "../../../errors/AppError";
import httpStatus from "http-status";

  // ← Make sure this is at the top

const createOrder = async (data: any, userId: string) => {
    console.log('Create Order Data:', data);

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const { customerName, items } = data;

        if (!items || items.length === 0) {
            throw new AppError(httpStatus.BAD_REQUEST, 'Order must have at least one item');
        }

        let totalPrice = 0;
        const orderItems: any[] = [];

        for (const item of items) {
            const product = await Product.findById(item.product).session(session);

            if (!product) {
                throw new AppError(httpStatus.NOT_FOUND, `Product not found: ${item.product}`);
            }
            if (product.status === 'out_of_stock') {
                throw new AppError(httpStatus.BAD_REQUEST, `Product "${product.name}" is currently unavailable`);
            }
            if (product.stock < item.quantity) {
                throw new AppError(httpStatus.BAD_REQUEST, `Only ${product.stock} items available for "${product.name}"`);
            }

            // Prevent duplicate products
            if (orderItems.some(i => i.product.toString() === product._id.toString())) {
                throw new AppError(httpStatus.BAD_REQUEST, `Product "${product.name}" is already added to the order`);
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
            await product.save({ session });
        }

        const order = await Order.create([{
            customerName,
            items: orderItems,
            totalPrice,
            createdBy: userId
        }], { session });

        await logActivity('order_created',
            `Order ${order[0].orderNumber} created for ${customerName}`,
            'order', order[0]._id, userId);

        // Check low stock and add to restock queue
        for (const item of orderItems) {
            const updatedProduct = await Product.findById(item.product).session(session);
            if (updatedProduct && updatedProduct.stock < updatedProduct.minStockThreshold) {
                await addToRestockQueue(updatedProduct, session);
            }
        }

        await session.commitTransaction();
        return order[0];

    } catch (error) {
        await session.abortTransaction();
        console.error('Order creation error:', error);   // ← Very helpful for debugging
        throw error;
    } finally {
        session.endSession();
    }
};
const getAllOrders = async (user: any, query: Record<string, unknown>) => {
    const { status, startDate, endDate } = query;
    const filter: any = {};

    if (status) filter.status = status;
    if (startDate || endDate) {
        filter.createdAt = {};

        if (startDate) {
            filter.createdAt.$gte = new Date(startDate as string | number | Date);
        }
        if (endDate) {
            filter.createdAt.$lte = new Date(endDate as string | number | Date);
        }
    }

    const resultQuery = new QueryBuilder(
        Order.find(filter).populate('createdBy', 'name').sort({ createdAt: -1 }),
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
}
const updateOrderStatus = async (user: any, id: string, data: any) => {
    const { status } = data;
  const order = await Order.findByIdAndUpdate(
    id,
    { status },
    { new: true }
  );

  if (!order) throw new AppError(httpStatus.NOT_FOUND, 'Order not found');

  await logActivity('order_updated', 
    `Order ${order.orderNumber} marked as ${status}`, 
    'order', order._id, user.userId);

  return order;
 }
const cancelOrder = async (user: any, id: string) => {

    const session = await startSession();
  session.startTransaction();

  try {
    const order = await Order.findById(id).session(session);
    if (!order || order.status === 'cancelled') {
      throw new AppError(httpStatus.NOT_FOUND, 'Order not found or already cancelled');
    }

    for (const item of order.items) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: item.quantity } },
        { session }
      );
    }

    order.status = 'cancelled';
    await order.save({ session });

    await logActivity('order_cancelled', 
      `Order ${order.orderNumber} cancelled`, 
      'order', order._id, user.userId);

    await session.commitTransaction();
    return order;
  } catch (error: any) {
    await session.abortTransaction();
    throw new AppError(httpStatus.BAD_REQUEST, error.message);
  } finally {
    session.endSession();
  }
 }


export const OrderServices = {
    createOrder,
    getAllOrders,
    updateOrderStatus,
    cancelOrder
};