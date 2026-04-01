/* eslint-disable @typescript-eslint/no-explicit-any */
import { Document, Query } from 'mongoose';

interface QueryParams {
  searchTerm?: string;
  minPrice?: string | number;
  maxPrice?: string | number;
  sort?: string;
  limit?: string | number;
  page?: string | number;
  fields?: string;
  [key: string]: any; // for dynamic filter fields
}

class QueryBuilder<T extends Document> {
  public modelQuery: Query<T[], T>;
  private query: QueryParams;

  constructor(modelQuery: Query<T[], T>, query: QueryParams) {
    this.modelQuery = modelQuery;
    this.query = query;
  }

  // Search with proper type handling
  search(searchableFields: string[]) {
    const { searchTerm } = this.query;

    if (searchTerm && searchableFields.length > 0) {
      const searchRegex = new RegExp(searchTerm, 'i');

      // Use type assertion to bypass strict FilterQuery checking for dynamic fields
      const searchQuery: any = {
        $or: searchableFields.map((field) => ({ [field]: searchRegex })),
      } as const; // helps a bit with inference

      this.modelQuery = this.modelQuery.find(searchQuery) as Query<T[], T>;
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
      }) as Query<T[], T>;
    } else if (minPrice !== undefined) {
      this.modelQuery = this.modelQuery.find({
        price: { $gte: minPrice },
      }) as Query<T[], T>;
    } else if (maxPrice !== undefined) {
      this.modelQuery = this.modelQuery.find({
        price: { $lte: maxPrice },
      }) as Query<T[], T>;
    }

    return this;
  }

  // General Filter (with $or for comma-separated values)
  filter() {
    const queryObject = { ...this.query };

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

    if (!fields.length) return this;

    const andConditions = fields.map(([key, value]) => {
      const values = Array.isArray(value) ? value : value.split(',');
      return {
        $or: values.map((v: any) => ({ [key]: v.trim() })),
      };
    });

    this.modelQuery = this.modelQuery.find({
      $and: andConditions,
    }) as Query<T[], T>;

    return this;
  }

  // Sort
  sort() {
    const sort =
      (this.query.sort || '')
        .split(',')
        .join(' ')
        .trim() || '-createdAt';

    this.modelQuery = this.modelQuery.sort(sort) as Query<T[], T>;
    return this;
  }

  // Limit (without pagination)
  limit() {
    const limit = this.query.limit ? Number(this.query.limit) : Infinity;

    if (limit !== Infinity) {
      this.modelQuery = this.modelQuery.limit(limit) as Query<T[], T>;
    }

    return this;
  }

  // Pagination
  paginate() {
    const page = Number(this.query.page) || 1;
    const limit = this.query.limit ? Number(this.query.limit) : 10; // default to 10 instead of Infinity

    const skip = (page - 1) * limit;

    this.modelQuery = this.modelQuery.skip(skip).limit(limit) as Query<T[], T>;
    return this;
  }

  // Field selection (projection)
  fields() {
    const fields =
      (this.query.fields || '')
        .split(',')
        .join(' ')
        .trim() || '-__v';

    this.modelQuery = this.modelQuery.select(fields) as Query<T[], T>;
    return this;
  }

  // Count total documents with metadata
  async countTotal(): Promise<{
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const filter = this.modelQuery.getFilter?.() || {};

    const total = await this.modelQuery.model.countDocuments(filter);

    const page = Number(this.query.page) || 1;
    const limit = this.query.limit ? Number(this.query.limit) : 10;

    const totalPages = Math.ceil(total / limit);

    return {
      total,
      page,
      limit,
      totalPages,
    };
  }
}

export default QueryBuilder;