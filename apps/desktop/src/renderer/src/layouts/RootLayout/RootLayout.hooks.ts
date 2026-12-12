import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { TUpdateState } from 'shared/types/update.types';

export function useSessionExpiry() {
  const queryClient = useQueryClient();

  useEffect(
    () =>
      window.wisp.onSessionExpired(() => {
        queryClient.resetQueries();
      }),
    [queryClient]
  );
}

export function useUpdateState() {
  const [updateState, setUpdateState] = useState<TUpdateState>();

  useEffect(() => window.wisp.onUpdateState(setUpdateState), []);

  return updateState;
}
