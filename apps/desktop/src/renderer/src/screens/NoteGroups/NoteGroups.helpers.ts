import { isManualAutomation } from 'helpers/automation';
import ApiErrorCode from 'shared/enums/ApiErrorCode';
import { TAutomation } from 'shared/types/automation.types';
import { TErrorResponse } from 'shared/types/common';
import { TNoteGroup } from 'shared/types/noteGroup.types';

import { NOTE_GROUP_CREATE_GENERIC_ERROR_MESSAGE } from './NoteGroups.constants';

export function formatNoteGroupMeta(noteCount: number): string {
  return `${noteCount} ${noteCount === 1 ? 'note' : 'notes'}`;
}

export function formatDuplicateTitleMessage(title: string): string {
  return `You already have a group called “${title.trim()}”.`;
}

export function isDuplicateNoteGroupTitle(groups: TNoteGroup[], title: string): boolean {
  const needle = title.trim().toLowerCase();

  return groups.some((group) => group.title.toLowerCase() === needle);
}

export function getCreateNoteGroupErrorMessage({
  errorCode,
  errorMessage,
}: TErrorResponse): string {
  return errorCode === ApiErrorCode.GENERIC_ERROR
    ? NOTE_GROUP_CREATE_GENERIC_ERROR_MESSAGE
    : errorMessage;
}

export function formatNoNoteGroupMatch(search: string): string {
  return `No group matches “${search}”.`;
}

export function formatNoteGroupRuleLine({ condition = '', enabled }: TAutomation): string {
  const sentence = `adds new notes when ${condition.charAt(0).toLowerCase()}${condition.slice(1)}`;

  return enabled ? `A${sentence.slice(1)}` : `Paused · ${sentence}`;
}

export function formatNoteGroupRuleHint(groupTitle: string): string {
  return `Every note you save from now on is checked. Matches go into ${groupTitle}.`;
}

export function findNoteGroupRule(automations: TAutomation[] = []): TAutomation | undefined {
  return automations.find(isManualAutomation);
}
