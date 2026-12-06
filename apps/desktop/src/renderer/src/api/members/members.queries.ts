const membersQueryKeys = {
  all: ['members'] as const,
  setting: () => [...membersQueryKeys.all, 'setting'] as const,
  featureFlags: () => [...membersQueryKeys.all, 'featureFlags'] as const,
};

export default membersQueryKeys;
