import { model, Schema } from 'mongoose';
import { IActivityLog } from './interface';
import { ActivityLogActionEnums, ActivityLogEntityEnums } from './const';

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    action: {
      type: String,
      enum: ActivityLogActionEnums,
      required: true,
    },
    message: {
      type: String,
      required: true,
      maxlength: 300,
    },
    entity: {
      type: String,
      enum: ActivityLogEntityEnums,
      required: true,
    },
    entityId: {
      type: Schema.Types.ObjectId,
      // no ref — generic, could point to any collection
    },
    performedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // logs are immutable
  }
);

ActivityLogSchema.index({ createdAt: -1 });

export const ActivityLog = model<IActivityLog>('ActivityLog', ActivityLogSchema);

