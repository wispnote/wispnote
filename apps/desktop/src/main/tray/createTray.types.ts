import { Engine } from '../engine';
import { TUpdater } from '../updater';

export type TCreateTrayParams = {
  engine: Engine;
  updater: TUpdater;
  onShowPanel: () => void;
  onOpenMainWindow: () => void;
};
