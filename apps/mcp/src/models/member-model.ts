export type TMember = {
  id: string;
  email: string;
};

export type TFeatureFlags = {
  semanticSearchAvailable: boolean;
};

export type TMemberSetting = {
  semanticSearchEnabled: boolean;
};

export type TMemberTokens = {
  accessToken: string;
  refreshToken: string;
};
