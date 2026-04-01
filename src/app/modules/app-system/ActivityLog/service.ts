import QueryBuilder from "../../../builder/QueryBuilder";
import { ActivityLog } from "./ActivityLog.model";

const getActivityLogs = async (query: Record<string, unknown>) => {
    const resultQuery = new QueryBuilder(
        ActivityLog.find().populate('performedBy', 'name').sort({ createdAt: -1 }),
        query,
    )
        .search(['action', 'message', 'entity'])
        .filter()
        .sort()
        .fields()
        .paginate()
        .limit();

    const result = await resultQuery.modelQuery;
    const meta = await resultQuery.countTotal();
    return { data: result, meta };

}
export const ActivityServices = {
    getActivityLogs,
};