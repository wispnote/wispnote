export type TPage<TContent> = {
  page: number;
  size: number;
  totalPages: number;
  totalElements: number;
  isLastPage: boolean;
  content: TContent[];
};
