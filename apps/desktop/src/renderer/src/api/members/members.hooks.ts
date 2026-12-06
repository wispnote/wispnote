import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { TCommonResponse, TErrorResponse } from 'shared/types/common';
import {
  TFeatureFlags,
  TMemberSetting,
  TUpdateMemberSettingRequestParams,
} from 'shared/types/member.types';

import { TMutationHookParams, TQueryHookParams } from 'types/common';

import {
  requestFeatureFlags,
  requestMemberSetting,
  requestUpdateMemberSetting,
} from './members.ipc';
import membersQueryKeys from './members.queries';

export function useGetMemberSetting({ queryParams }: TQueryHookParams = {}) {
  const { data, isLoading, isPending, isError } = useQuery<TCommonResponse<TMemberSetting>>({
    queryKey: membersQueryKeys.setting(),
    queryFn: requestMemberSetting,
    ...queryParams,
  });

  return {
    data: data?.result,
    isLoading,
    isPending,
    isError,
  };
}

export function useGetFeatureFlags({ queryParams }: TQueryHookParams = {}) {
  const { data, isLoading, isPending, isError } = useQuery<TCommonResponse<TFeatureFlags>>({
    queryKey: membersQueryKeys.featureFlags(),
    queryFn: requestFeatureFlags,
    ...queryParams,
  });

  return {
    data: data?.result,
    isLoading,
    isPending,
    isError,
  };
}

export function useUpdateMemberSetting({
  onSuccess,
  onError,
}: TMutationHookParams<TMemberSetting, TErrorResponse> = {}) {
  const queryClient = useQueryClient();

  const { mutate: updateMemberSetting, isPending } = useMutation<
    TCommonResponse<TMemberSetting>,
    TErrorResponse,
    TUpdateMemberSettingRequestParams
  >({
    mutationFn: requestUpdateMemberSetting,
    onSuccess: (response) => {
      queryClient.setQueryData(membersQueryKeys.setting(), response);
      onSuccess?.(response.result);
    },
    onError: (requestError) => onError?.(requestError),
  });

  return {
    updateMemberSetting,
    isPending,
  };
}
