import { Model, FilterQuery, UpdateQuery } from 'mongoose';
import { PaginationDto } from './pagination/dto/pagination.dto';

export class BaseRepository<T> {
  constructor(private readonly model: Model<T>) {}

  /**
   * Finds a single document that matches the provided filter.
   *
   * @param filter - The conditions to filter the documents.
   * @param projection - Optional. Fields to include or exclude from the returned document.
   * @returns A promise that resolves with the found document, or null if no document matches the filter.
   */
  async findOne(filter: FilterQuery<T>, projection?: any) {
    return this.model.findOne(filter, projection).exec();
  }

  async findWithPagination(
    pagination: PaginationDto,
    where: any  = {},
    select: any = undefined,
    include: any = undefined,
  ) {
    const { page, limit, sortBy, sortOrder, search } = pagination;
    const skip = (page - 1) * limit;

    const sortOptions: Record<string, 1 | -1> =
      sortBy && typeof sortBy === 'string'
        ? { [sortBy]: sortOrder === 'desc' ? -1 : 1 }
        : { created_at: -1 };

    const query = this.model
      .find(where)
      .skip(skip)
      .limit(limit)
      .sort(sortOptions);

    // Apply select fields if provided
    if (select) {
      query.select(select);
    }

    // Execute queries in parallel for better performance
    const [total, items] = await Promise.all([
      this.model.countDocuments(where),
      query.exec(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: items,
      meta: {
        totalItems: total,
        itemsPerPage: limit,
        totalPages,
        currentPage: page,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  /**
   * Creates a new document in the database.
   *
   * @param data - The object with the data to create a new document.
   * @returns A promise that resolves with the newly created document.
   */
  async create(data: Partial<T>) {
    const createdDoc = new this.model(data);
    return createdDoc.save();
  }

  /**
   * Finds a single document that matches the provided filter and updates it with the
   * provided data.
   *
   * @param filter - The conditions to filter the documents.
   * @param update - The data to update the document with.
   * @returns A promise that resolves with the updated document.
   */
  async update(filter: FilterQuery<T>, update: UpdateQuery<T>) {
    return this.model.findOneAndUpdate(filter, update, { new: true }).exec();
  }

  /**
   * Recursively removes all undefined, null, and empty string values from an object or array.
   * @param obj - The object or array to clean.
   * @returns A new object or array with all unwanted values removed.
   */
  async cleanObject(obj: any): Promise<any> {
    if (Array.isArray(obj)) {
      // Clean each element in the array and remove empty elements
      const cleanedArray = await Promise.all(
        obj.map(async (item) => this.cleanObject(item)),
      );
      return cleanedArray.filter(
        (item) => item !== undefined && item !== null && item !== '',
      );
    } else if (obj !== null && typeof obj === 'object') {
      // Clean each property of the object recursively
      return Object.fromEntries(
        await Promise.all(
          Object.entries(obj)
            .filter(
              ([_, value]) =>
                value !== undefined && value !== null && value !== '',
            )
            .map(async ([key, value]) => [key, await this.cleanObject(value)]),
        ),
      );
    }
    return obj;
  }
}
