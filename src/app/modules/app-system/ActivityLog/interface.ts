import mongoose, { Document } from "mongoose";

export type ActivityAction =
  | 'order_created'
  | 'order_updated'
  | 'order_cancelled'
  | 'stock_updated'
  | 'product_added'
  | 'product_updated'
  | 'restock_queued'
  | 'restock_resolved'
  | 'category_created'
  | 'user_login'
  | 'user_signup';

export interface IActivityLog extends Document {
  action: ActivityAction;
  message: string;          // human-readable, e.g. "Order #ORD-20240101-0001 created"
  entity: 'order' | 'product' | 'category' | 'restock' | 'user';
  entityId?: mongoose.Types.ObjectId;
  performedBy: mongoose.Types.ObjectId;
  createdAt: Date;
}