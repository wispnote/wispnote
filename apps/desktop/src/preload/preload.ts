import { contextBridge, ipcRenderer } from 'electron';

import { IPC_CHANNELS } from 'shared/constants/channels';
import { TCaptureHudIntent, TCaptureHudState } from 'shared/types/captureHud.types';
import { TIpcRequest, TIpcResponse, TWispBridge } from 'shared/types/ipc.types';
import { TQuickPasteIntent, TQuickPasteState } from 'shared/types/quickPaste.types';
import { TAppearanceSettings } from 'shared/types/settings.types';
import { TUpdateState } from 'shared/types/update.types';

import { subscribe } from './preload.helpers';

const bridge: TWispBridge = {
  onHudState(handler) {
    return subscribe<TCaptureHudState>(IPC_CHANNELS.hudState, handler);
  },
  sendHudIntent(intent: TCaptureHudIntent) {
    ipcRenderer.send(IPC_CHANNELS.hudIntent, intent);
  },
  onQuickPasteState(handler) {
    return subscribe<TQuickPasteState>(IPC_CHANNELS.quickPasteState, handler);
  },
  sendQuickPasteIntent(intent: TQuickPasteIntent) {
    ipcRenderer.send(IPC_CHANNELS.quickPasteIntent, intent);
  },
  onSessionExpired(handler) {
    return subscribe<void>(IPC_CHANNELS.sessionExpired, handler);
  },
  ipcRequest<TResult>(request: TIpcRequest): Promise<TIpcResponse<TResult>> {
    return ipcRenderer.invoke(IPC_CHANNELS.apiRequest, request);
  },
  signOut() {
    return ipcRenderer.invoke(IPC_CHANNELS.signOut);
  },
  signInWithGoogle() {
    return ipcRenderer.invoke(IPC_CHANNELS.googleSignIn);
  },
  cancelGoogleSignIn() {
    return ipcRenderer.invoke(IPC_CHANNELS.googleSignInCancel);
  },
  signInWithApple() {
    return ipcRenderer.invoke(IPC_CHANNELS.appleSignIn);
  },
  cancelAppleSignIn() {
    return ipcRenderer.invoke(IPC_CHANNELS.appleSignInCancel);
  },
  getSettings() {
    return ipcRenderer.invoke(IPC_CHANNELS.settingsGet);
  },
  setSettings(patch: Partial<TAppearanceSettings>) {
    return ipcRenderer.invoke(IPC_CHANNELS.settingsSet, patch);
  },
  onSettingsChanged(handler) {
    return subscribe<TAppearanceSettings>(IPC_CHANNELS.settingsChanged, handler);
  },
  onUpdateState(handler) {
    return subscribe<TUpdateState>(IPC_CHANNELS.updateState, handler);
  },
};

contextBridge.exposeInMainWorld('wisp', bridge);
