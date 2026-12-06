import API_ENDPOINT from 'shared/constants/apiEndpoint';
import { TCommonResponse } from 'shared/types/common';
import {
  TFeatureFlags,
  TMemberSetting,
  TUpdateMemberSettingRequestParams,
} from 'shared/types/member.types';

import Ipc from 'helpers/ipc';

export async function requestMemberSetting(): Promise<TCommonResponse<TMemberSetting>> {
  const response = await Ipc.get<TCommonResponse<TMemberSetting>>(API_ENDPOINT.MEMBER_SETTINGS);
  return response.data;
}

export async function requestUpdateMemberSetting(
  params: TUpdateMemberSettingRequestParams
): Promise<TCommonResponse<TMemberSetting>> {
  const response = await Ipc.put<TCommonResponse<TMemberSetting>>(
    API_ENDPOINT.MEMBER_SETTINGS,
    params
  );
  return response.data;
}

export async function requestFeatureFlags(): Promise<TCommonResponse<TFeatureFlags>> {
  const response = await Ipc.get<TCommonResponse<TFeatureFlags>>(API_ENDPOINT.MEMBER_FEATURE_FLAGS);
  return response.data;
}
