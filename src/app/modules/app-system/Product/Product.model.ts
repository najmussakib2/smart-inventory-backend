/* eslint-disable @typescript-eslint/no-explicit-any */
import { model, Schema } from 'mongoose';
import { IProduct } from './interface';



const ProductSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    stock: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    minStockThreshold: {
      type: Number,
      required: [true, 'Minimum stock threshold is required'],
      min: [0, 'Threshold cannot be negative'],
      default: 5,
    },
    status: {
      type: String,
      enum: ['active', 'out_of_stock'],
      default: 'active',
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

// Auto-update status when stock changes
ProductSchema.pre('save', function (next) {
  if (this.isModified('stock')) {
    this.status = this.stock === 0 ? 'out_of_stock' : 'active';
  }
  next();
});

// Also handle findOneAndUpdate operations
ProductSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate() as Record<string, any>;
  if (update?.stock !== undefined || update?.$set?.stock !== undefined) {
    const newStock = update?.stock ?? update?.$set?.stock;
    const status = newStock === 0 ? 'out_of_stock' : 'active';
    if (update.$set) {
      update.$set.status = status;
    } else {
      update.$set = { status };
    }
  }
  next();
});

// Indexes for common queries
ProductSchema.index({ category: 1 });
ProductSchema.index({ status: 1 });
ProductSchema.index({ name: 'text' }); // enables text search

export const Product = model<IProduct>('Product', ProductSchema);
