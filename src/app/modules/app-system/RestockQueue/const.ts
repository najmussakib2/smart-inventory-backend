/* eslint-disable @typescript-eslint/no-explicit-any */
import logActivity from "../../../utils/activityLogger";
import { RestockQueue } from "./RestockQueue.model";

export type RestockPriority = 'high' | 'medium' | 'low';

export const RestockPriorityEnums: RestockPriority[] = ['high', 'medium', 'low'];

export async function addToRestockQueue(
  product: any, 
  session: any = null   // Make session optional with default null
) {
  const priority = RestockQueue.computePriority(
    product.stock, 
    product.minStockThreshold
  );

  const updateOptions: any = {
    upsert: true,
    new: true,           // returns the updated document
  };

  // Add session to options only if it exists
  if (session) {
    updateOptions.session = session;
  }

  await RestockQueue.findOneAndUpdate(
    { product: product._id },
    {
      currentStock: product.stock,
      threshold: product.minStockThreshold,
      priority,
      resolved: false,
      // resolvedAt will remain undefined (or you can explicitly set it to null if needed)
    },
    updateOptions
  );

  await logActivity(
    'restock_queued', 
    `Product "${product.name}" added to restock queue (${priority})`, 
    'restock', 
    product._id, 
    product.createdBy
  );
}