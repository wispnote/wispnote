import { useIconColor } from '../Icon.helpers';
import { TIconProps } from '../Icon.types';

function Code02Icon({ width = 24, height = 24, strokeWidth = 2, iconColor }: TIconProps) {
  const stroke = useIconColor(iconColor);

  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <path
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
        d="M17 17L22 12L17 7M7 7L2 12L7 17M14 3L10 21"
      />
    </svg>
  );
}

export default Code02Icon;
