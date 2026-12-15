export const IPC_CHANNELS = {
  hudState: 'hud:state',
  hudIntent: 'hud:intent',
  quickPasteState: 'quick-paste:state',
  quickPasteIntent: 'quick-paste:intent',
  apiRequest: 'api:request',
  sessionExpired: 'auth:session-expired',
  signOut: 'auth:sign-out',
  googleSignIn: 'auth:google-sign-in',
  googleSignInCancel: 'auth:google-sign-in-cancel',
  appleSignIn: 'auth:apple-sign-in',
  appleSignInCancel: 'auth:apple-sign-in-cancel',
  settingsGet: 'settings:get',
  settingsSet: 'settings:set',
  settingsChanged: 'settings:changed',
  updateState: 'update:state',
} as const;

export type TIpcChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS];
