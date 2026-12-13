import AutomationActionType from 'shared/enums/AutomationActionType';
import AutomationCheckRunOutcome from 'shared/enums/AutomationCheckRunOutcome';
import AutomationCheckRunStatus from 'shared/enums/AutomationCheckRunStatus';

import { TPaginatedResponse, TPaginationRequestParams } from './common';

export type TAutomationCheckRun = {
  status: AutomationCheckRunStatus;
  outcome?: AutomationCheckRunOutcome;
  actionType?: AutomationActionType;
  condition?: string;
  requiredGroupId?: string;
  requiredGroupTitle?: string;
  confidence?: number;
  details?: string;
  updatedAt: string;
};

export type TAutomation = {
  id: string;
  ruleText?: string;
  enabled: boolean;
  actionType?: AutomationActionType;
  condition?: string;
  requiredGroupId?: string;
  requiredGroupTitle?: string;
  createdAt: string;
  updatedAt?: string;
  checkRun?: TAutomationCheckRun;
};

export type TAutomationSuggestion = {
  id: string;
  ruleText: string;
};

export type TAutomationsFilterParams = {
  sortBy?: 'createdAt' | 'updatedAt';
  isAscending?: boolean;
  enabled?: boolean;
  requiredGroupId?: string;
};

export type TAutomationListRequestParams = TPaginationRequestParams<TAutomationsFilterParams>;

export type TAutomationListResponse = {
  result: TPaginatedResponse<TAutomation>['result'] & {
    activeCount: number;
  };
};

export type TAutomationDetailRequestParams = {
  automationId: string;
};

export type TCreateAutomationRequestParams = {
  ruleText?: string;
  actionType?: AutomationActionType;
  condition?: string;
  requiredGroupId?: string;
};

export type TUpdateAutomationRequestParams = TAutomationDetailRequestParams & {
  ruleText?: string;
  condition?: string;
  enabled?: boolean;
};

export type TToggleAutomationRequestParams = TAutomationDetailRequestParams & {
  enabled: boolean;
};
