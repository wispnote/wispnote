import { useState } from 'react';

import Box from 'components/core/Box';
import Button from 'components/core/Button';
import IconButton from 'components/core/IconButton';
import Popover from 'components/core/Popover';
import { DotsHorizontalIcon, Trash01Icon } from 'components/Icons';

import { useDeleteNoteGroup } from 'api/noteGroups';

import { NOTE_GROUP_MENU_WIDTH } from '../NoteGroups.constants';
import { TNoteGroupMenuProps } from '../NoteGroups.types';

function NoteGroupMenu({ noteGroupId, onDeleted }: TNoteGroupMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { deleteNoteGroup, isPending: isDeleting } = useDeleteNoteGroup({ onSuccess: onDeleted });

  function handleToggle() {
    setIsOpen((current) => !current);
  }

  function handleDelete() {
    deleteNoteGroup({ noteGroupId });
  }

  return (
    <Popover
      open={isOpen}
      onOpenChange={setIsOpen}
      width={NOTE_GROUP_MENU_WIDTH}
      content={
        <Box p="xs">
          <Button
            label="Delete group"
            variant="textError"
            size="small"
            leftIcon={Trash01Icon}
            loading={isDeleting}
            block
            onPress={handleDelete}
          />
        </Box>
      }>
      <IconButton
        icon={DotsHorizontalIcon}
        variant="secondary"
        size="small"
        onPress={handleToggle}
      />
    </Popover>
  );
}

export default NoteGroupMenu;
