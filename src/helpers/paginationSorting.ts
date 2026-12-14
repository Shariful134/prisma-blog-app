type IOptions = {
  page?: string;
  limit?: string;
  orderBy?: string;
  sortBy?: string;
};

type IReturn = {
  page: number;
  limit: number;
  skip: number;
  sortOrder: string;
  sortBy: string;
};

const paginationSorting = (options: IOptions): IReturn => {
  const page = Number(options.page ?? 1);
  const limit = Number(options.limit ?? 10);
  const skip = (page - 1) * limit;

  const sortOrder = options.orderBy ?? 'asc';
  const sortBy = options.sortBy ?? 'createdAt';

  return {
    page,
    limit,
    skip,
    sortOrder,
    sortBy,
  };
};

export default paginationSorting;
