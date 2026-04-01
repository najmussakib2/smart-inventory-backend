import mongoose, { Document } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}