export enum SourceKind {
  WEB = 'WEB',
  PDF = 'PDF',
  FILE = 'FILE',
  MAIL = 'MAIL',
  APP = 'APP',
}

export type TSource = {
  id: string;
  kind: SourceKind;
  title: string;
  url?: string;
  filePath?: string;
  appName?: string;
  pageCount?: number;
  noteCount: number;
  lastActivityAt?: string;
};

export type TSourceListParams = {
  page: number;
  size: number;
  kind?: SourceKind;
};
