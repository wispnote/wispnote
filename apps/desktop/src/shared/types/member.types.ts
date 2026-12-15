export type TMemberSetting = {
  semanticSearchEnabled: boolean;
  aiProcessingEnabled?: boolean;
};

export type TUpdateMemberSettingRequestParams = {
  semanticSearchEnabled: boolean;
  aiProcessingEnabled?: boolean;
};

export type TFeatureFlags = {
  semanticSearchAvailable: boolean;
};
