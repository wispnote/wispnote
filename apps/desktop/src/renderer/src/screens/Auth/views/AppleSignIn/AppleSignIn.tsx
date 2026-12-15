import { useNavigate } from '@tanstack/react-router';

import { useAppleSignIn } from 'api/auth';

import Box from 'components/core/Box';
import Button from 'components/core/Button';
import Text from 'components/core/Text';
import { AppleIcon } from 'components/Icons';

import ApiErrorCode from 'shared/enums/ApiErrorCode';
import { isAccessError } from 'screens/Auth/Auth.helpers';

import { TErrorResponse } from 'shared/types/common';

function AppleSignIn() {
  const navigate = useNavigate();

  function handleError(signInError?: TErrorResponse) {
    if (signInError?.errorCode === ApiErrorCode.ACCESS_PENDING) {
      navigate({ to: '/access-pending', search: {} });
    }

    if (signInError?.errorCode === ApiErrorCode.ACCESS_REJECTED) {
      navigate({ to: '/access-rejected', search: {} });
    }
  }

  const { signIn, cancel, isPending, error } = useAppleSignIn({ onError: handleError });
  const visibleError = isAccessError(error) ? null : error;

  return (
    <Box gap="m">
      <Button
        label={isPending ? 'Waiting for Apple…' : 'Continue with Apple'}
        variant="secondary"
        size="large"
        leftIcon={AppleIcon}
        onPress={isPending ? cancel : signIn}
        block
      />
      {visibleError && (
        <Text variant="caption" color="statusErrorPrimary">
          {visibleError.errorMessage}
        </Text>
      )}
    </Box>
  );
}

export default AppleSignIn;
