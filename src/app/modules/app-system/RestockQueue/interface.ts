import mongoose from "mongoose";
import { RestockPriority } from "./const";

export interface IRestockQueue extends Document {
  product: mongoose.Types.ObjectId;
  currentStock: number;
  threshold: number;
  priority: RestockPriority;
  resolved: boolean;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}