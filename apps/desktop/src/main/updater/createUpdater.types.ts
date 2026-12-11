import { MainWindow } from '../windows';

export type TCreateUpdaterParams = {
  app: Electron.App;
  mainWindow: MainWindow;
};

export type TUpdaterStatus = 'idle' | 'available' | 'downloading';

export type TUpdater = {
  getStatus: () => TUpdaterStatus;
  getVersion: () => string | undefined;
  onChange: (listener: () => void) => void;
  update: () => void;
};
