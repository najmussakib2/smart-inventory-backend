/* eslint-disable no-unused-vars */
import { Model, model, Schema } from 'mongoose';
import { IRestockQueue } from './interface';
import { RestockPriority, RestockPriorityEnums } from './const';

const RestockQueueSchema = new Schema<IRestockQueue>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      unique: true, // one active entry per product at a time
    },
    currentStock: {
      type: Number,
      required: true,
      min: 0,
    },
    threshold: {
      type: Number,
      required: true,
      min: 0,
    },
    priority: {
      type: String,
      enum: RestockPriorityEnums,
      required: true,
    },
    resolved: {
      type: Boolean,
      default: false,
    },
    resolvedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Priority logic based on stock vs threshold ratio:
//   stock === 0              → high
//   stock <= threshold / 2   → medium
//   stock < threshold        → low
RestockQueueSchema.statics.computePriority = function (
  stock: number,
  threshold: number
): RestockPriority {
  if (stock === 0) return 'high';
  if (stock <= Math.floor(threshold / 2)) return 'medium';
  return 'low';
};

export interface IRestockQueueModel extends Model<IRestockQueue> {
  computePriority(stock: number, threshold: number): RestockPriority;
}
// Sort unresolved items: high → medium → low, then by lowest stock
RestockQueueSchema.index({ resolved: 1, priority: 1, currentStock: 1 });

export const RestockQueue = model<IRestockQueue, IRestockQueueModel>('RestockQueue', RestockQueueSchema);
