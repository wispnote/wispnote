import { TAutomation } from 'shared/types/automation.types';
import { TNoteGroup } from 'shared/types/noteGroup.types';

export type TNoteGroupFormValues = {
  title: string;
  description?: string;
  condition?: string;
};

export type TNoteGroupRuleFormValues = {
  condition?: string;
};

export type TNoteGroupRuleProps = {
  noteGroup: TNoteGroup;
};

export type TNoteGroupRuleEditorProps = TNoteGroupRuleProps & {
  rule?: TAutomation;
  onClose: () => void;
};

export type TNoteGroupMenuProps = {
  noteGroupId: string;
  onDeleted: () => void;
};

export type TSelectNoteGroupHandler = (group: TNoteGroup) => void;

export type TNoteGroupsToolbarProps = {
  search: string;
  onSearchChange: (search: string) => void;
  onNewGroup: () => void;
};

export type TNoteGroupFormProps = {
  onClose: () => void;
};

export type TNoteGroupsContentProps = {
  search: string;
  onSelectGroup: TSelectNoteGroupHandler;
};

export type TNoteGroupCardProps = {
  group: TNoteGroup;
  onPress: TSelectNoteGroupHandler;
};
