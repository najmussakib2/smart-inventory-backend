"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
class QueryBuilder {
    constructor(modelQuery, query) {
        this.modelQuery = modelQuery;
        this.query = query;
    }
    // Search with proper type handling
    search(searchableFields) {
        const { searchTerm } = this.query;
        if (searchTerm && searchableFields.length > 0) {
            const searchRegex = new RegExp(searchTerm, 'i');
            // Use type assertion to bypass strict FilterQuery checking for dynamic fields
            const searchQuery = {
                $or: searchableFields.map((field) => ({ [field]: searchRegex })),
            }; // helps a bit with inference
            this.modelQuery = this.modelQuery.find(searchQuery);
        }
        return this;
    }
    // Price Range Filter
    priceRange() {
        const minPrice = this.query.minPrice ? Number(this.query.minPrice) : undefined;
        const maxPrice = this.query.maxPrice ? Number(this.query.maxPrice) : undefined;
        if (minPrice !== undefined && maxPrice !== undefined) {
            this.modelQuery = this.modelQuery.find({
                price: { $gte: minPrice, $lte: maxPrice },
            });
        }
        else if (minPrice !== undefined) {
            this.modelQuery = this.modelQuery.find({
                price: { $gte: minPrice },
            });
        }
        else if (maxPrice !== undefined) {
            this.modelQuery = this.modelQuery.find({
                price: { $lte: maxPrice },
            });
        }
        return this;
    }
    // General Filter (with $or for comma-separated values)
    filter() {
        const queryObject = Object.assign({}, this.query);
        const excludeFields = [
            'searchTerm',
            'limit',
            'sort',
            'page',
            'fields',
            'minPrice',
            'maxPrice',
        ];
        excludeFields.forEach((field) => delete queryObject[field]);
        const fields = Object.entries(queryObject);
        if (!fields.length)
            return this;
        const andConditions = fields.map(([key, value]) => {
            const values = Array.isArray(value) ? value : value.split(',');
            return {
                $or: values.map((v) => ({ [key]: v.trim() })),
            };
        });
        this.modelQuery = this.modelQuery.find({
            $and: andConditions,
        });
        return this;
    }
    // Sort
    sort() {
        const sort = (this.query.sort || '')
            .split(',')
            .join(' ')
            .trim() || '-createdAt';
        this.modelQuery = this.modelQuery.sort(sort);
        return this;
    }
    // Limit (without pagination)
    limit() {
        const limit = this.query.limit ? Number(this.query.limit) : Infinity;
        if (limit !== Infinity) {
            this.modelQuery = this.modelQuery.limit(limit);
        }
        return this;
    }
    // Pagination
    paginate() {
        const page = Number(this.query.page) || 1;
        const limit = this.query.limit ? Number(this.query.limit) : 10; // default to 10 instead of Infinity
        const skip = (page - 1) * limit;
        this.modelQuery = this.modelQuery.skip(skip).limit(limit);
        return this;
    }
    // Field selection (projection)
    fields() {
        const fields = (this.query.fields || '')
            .split(',')
            .join(' ')
            .trim() || '-__v';
        this.modelQuery = this.modelQuery.select(fields);
        return this;
    }
    // Count total documents with metadata
    countTotal() {
        var _a, _b;
        return __awaiter(this, void 0, void 0, function* () {
            const filter = ((_b = (_a = this.modelQuery).getFilter) === null || _b === void 0 ? void 0 : _b.call(_a)) || {};
            const total = yield this.modelQuery.model.countDocuments(filter);
            const page = Number(this.query.page) || 1;
            const limit = this.query.limit ? Number(this.query.limit) : 10;
            const totalPages = Math.ceil(total / limit);
            return {
                total,
                page,
                limit,
                totalPages,
            };
        });
    }
}
exports.default = QueryBuilder;
