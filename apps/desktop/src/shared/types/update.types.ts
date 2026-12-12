export type TUpdateStatus = 'idle' | 'available' | 'downloading';

export type TUpdateState = {
  status: TUpdateStatus;
  version?: string;
  percent: number;
};
