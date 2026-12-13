import { useMemo } from 'react';
import { App } from 'antd';

import { TToast } from './useToast.types';

function useToast(): TToast {
  const { message } = App.useApp();

  return useMemo(
    () => ({
      showSuccess: (text: string) => {
        message.success(text);
      },
      showError: (text: string) => {
        message.error(text);
      },
    }),
    [message]
  );
}

export default useToast;
