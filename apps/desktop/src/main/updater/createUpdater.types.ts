import { TUpdateStatus } from 'shared/types/update.types';

import { MainWindow } from '../windows';

export type TCreateUpdaterParams = {
  app: Electron.App;
  mainWindow: MainWindow;
};

export type TUpdater = {
  getStatus: () => TUpdateStatus;
  getVersion: () => string | undefined;
  onChange: (listener: () => void) => void;
  update: () => void;
};
