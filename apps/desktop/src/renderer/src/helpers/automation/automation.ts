import { TAutomation } from 'shared/types/automation.types';

export function isManualAutomation(automation: TAutomation): boolean {
  return !automation.ruleText;
}
