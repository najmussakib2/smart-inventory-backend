import mongoose, { Document } from "mongoose";
import { ProductStatus } from "./const";

export interface IProduct extends Document {
  name: string;
  category: mongoose.Types.ObjectId;
  price: number;
  stock: number;
  minStockThreshold: number;
  status: ProductStatus;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}