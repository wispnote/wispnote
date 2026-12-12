import { autoUpdater } from 'electron-updater';

import { IPC_CHANNELS } from 'shared/constants/channels';
import { TUpdateState, TUpdateStatus } from 'shared/types/update.types';

import { log } from '../helpers';

import {
  LATER_BUTTON_INDEX,
  UPDATE_BUTTON_INDEX,
  UPDATE_BUTTONS,
  UPDATE_CHECK_INTERVAL_MS,
} from './createUpdater.constants';
import { TCreateUpdaterParams, TUpdater } from './createUpdater.types';

export function createUpdater({ app, mainWindow }: TCreateUpdaterParams): TUpdater {
  const listeners: Array<() => void> = [];
  let status: TUpdateStatus = 'idle';
  let version: string | undefined;
  let askedVersion: string | undefined;
  let isFirstCheck = true;
  let percent = 0;

  function publish(): void {
    const state: TUpdateState = { status, version, percent };
    mainWindow.send(IPC_CHANNELS.updateState, state);
  }

  function setStatus(next: TUpdateStatus): void {
    status = next;
    listeners.forEach((listener) => listener());
    publish();
  }

  async function check(): Promise<void> {
    try {
      await autoUpdater.checkForUpdates();
    } catch {
      // ignore
    }

    isFirstCheck = false;
  }

  async function update(): Promise<void> {
    if (status !== 'available') {
      return;
    }

    log('update', `downloading ${version}`);
    percent = 0;
    setStatus('downloading');
    mainWindow.reveal();

    try {
      await autoUpdater.downloadUpdate();
    } catch {
      setStatus('available');
    }
  }

  async function ask(): Promise<void> {
    const response = await mainWindow.showMessageBox({
      type: 'info',
      message: `WispNote ${version} is available`,
      detail: `You have ${app.getVersion()}. WispNote downloads the update and restarts.`,
      buttons: UPDATE_BUTTONS,
      defaultId: UPDATE_BUTTON_INDEX,
      cancelId: LATER_BUTTON_INDEX,
    });

    if (response === UPDATE_BUTTON_INDEX) {
      update();
    }
  }

  if (app.isPackaged) {
    autoUpdater.logger = null;
    autoUpdater.autoDownload = false;

    autoUpdater.on('update-available', (info) => {
      if (status === 'downloading') {
        return;
      }

      version = info.version;
      log('update', `${info.version} is available`);
      setStatus('available');

      if (askedVersion !== info.version && (isFirstCheck || mainWindow.isVisible())) {
        askedVersion = info.version;
        ask();
      }
    });

    autoUpdater.on('download-progress', (progress) => {
      percent = Math.round(progress.percent);
      publish();
    });

    autoUpdater.on('update-downloaded', (info) => {
      log('update', `restarting to install ${info.version}`);
      autoUpdater.quitAndInstall();
    });

    autoUpdater.on('error', (error) => {
      log('update', `failed: ${error.message}`);
    });

    check();
    setInterval(check, UPDATE_CHECK_INTERVAL_MS);
  }

  return {
    getStatus: () => status,
    getVersion: () => version,
    onChange: (listener) => {
      listeners.push(listener);
    },
    update,
  };
}
