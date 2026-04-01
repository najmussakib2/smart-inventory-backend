import mongoose, { Document } from 'mongoose';
import { OrderStatus } from './const';

export interface IOrderItem {
  product: mongoose.Types.ObjectId;
  productName: string; // snapshot at order time — product name may change later
  quantity: number;
  unitPrice: number;   // snapshot at order time — price may change later
  subtotal: number;
}

export interface IOrder extends Document {
  orderNumber: string;
  customerName: string;
  items: IOrderItem[];
  totalPrice: number;
  status: OrderStatus;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}