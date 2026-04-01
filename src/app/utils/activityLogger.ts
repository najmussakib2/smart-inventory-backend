/* eslint-disable @typescript-eslint/no-explicit-any */
import { ActivityLog } from "../modules/app-system/ActivityLog/ActivityLog.model";


const logActivity = async (action: string, message: string, entity: string, entityId: any, performedBy: any) => {
  try {
    await ActivityLog.create({
      action,
      message,
      entity,
      entityId,
      performedBy,
    });
  } catch (err) {
    console.error('Activity log failed:', err);
  }
};

export default logActivity;