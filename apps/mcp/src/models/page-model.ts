export type TPage<TContent> = {
  page: number;
  size: number;
  totalPages: number;
  totalElements: number;
  isLastPage: boolean;
  content: TContent[];
};

export type TCursor = {
  page: number;
  size: number;
};

export type TPageLimits = {
  defaultLimit: number;
  maxLimit: number;
};

export type TPageParams = {
  cursor?: string;
  limit?: number;
};
