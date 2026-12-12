import Box from 'components/core/Box';
import Text from 'components/core/Text';

import {
  UPDATE_PROGRESS_BAR_HEIGHT,
  UPDATE_PROGRESS_COMPLETE,
  UPDATE_PROGRESS_WIDTH,
} from '../RootLayout.constants';
import { TUpdateProgressProps } from '../RootLayout.types';

function UpdateProgress({ version, percent }: TUpdateProgressProps) {
  const isComplete = percent >= UPDATE_PROGRESS_COMPLETE;

  return (
    <Box
      height="100%"
      alignItems="center"
      justifyContent="center"
      backgroundColor="backgroundPrimary">
      <Box width={UPDATE_PROGRESS_WIDTH} alignItems="center">
        <Text as="h1" variant="title" textAlign="center">
          Downloading WispNote {version}
        </Text>
        <Box
          width="100%"
          height={UPDATE_PROGRESS_BAR_HEIGHT}
          borderRadius={UPDATE_PROGRESS_BAR_HEIGHT / 2}
          mt="ml"
          backgroundColor="backgroundTertiary">
          <Box
            width={`${percent}%`}
            height="100%"
            borderRadius={UPDATE_PROGRESS_BAR_HEIGHT / 2}
            backgroundColor="buttonPrimary"
          />
        </Box>
        <Text variant="bodySub" color="textSecondary" textAlign="center" mt="sm">
          {isComplete
            ? 'Restarting…'
            : `${percent}%. WispNote restarts when the download finishes.`}
        </Text>
      </Box>
    </Box>
  );
}

export default UpdateProgress;
