import { ReactNode } from 'react';

export type TModalProps = {
  open: boolean;
  onClose: () => void;
  width?: number;
  children: ReactNode;
};
