import { useIconColor } from '../Icon.helpers';
import { TIconProps } from '../Icon.types';

function AppleIcon({ width = 24, height = 24, iconColor }: TIconProps) {
  const fill = useIconColor(iconColor);

  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <path
        fill={fill}
        d="M17.05 12.54c-.03-2.72 2.22-4.03 2.32-4.09-1.27-1.85-3.23-2.1-3.93-2.13-1.67-.17-3.26.99-4.11.99-.85 0-2.15-.96-3.54-.94-1.82.03-3.5 1.06-4.43 2.69-1.89 3.28-.48 8.13 1.36 10.79.9 1.3 1.97 2.76 3.38 2.71 1.36-.05 1.87-.88 3.51-.88 1.64 0 2.1.88 3.54.85 1.46-.03 2.39-1.33 3.28-2.63 1.03-1.51 1.46-2.97 1.48-3.05-.03-.01-2.84-1.09-2.86-4.31ZM14.35 4.55c.75-.91 1.25-2.17 1.11-3.43-1.08.04-2.38.72-3.15 1.62-.69.8-1.3 2.08-1.13 3.31 1.2.09 2.42-.61 3.17-1.5Z"
      />
    </svg>
  );
}

export default AppleIcon;
