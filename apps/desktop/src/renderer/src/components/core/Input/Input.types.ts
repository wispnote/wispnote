import type { InputProps } from 'antd';

import { TIconComponent } from 'components/Icons';

export type TInputProps = Pick<
  InputProps,
  | 'autoFocus'
  | 'disabled'
  | 'placeholder'
  | 'name'
  | 'size'
  | 'maxLength'
  | 'inputMode'
  | 'autoComplete'
> & {
  value?: string;
  onChangeText: (value: string) => void;
  onPressEnter?: () => void;
  onPressEscape?: () => void;
  onBlur?: () => void;
  label?: string;
  error?: string;
  secure?: boolean;
  multiline?: boolean;
  minRows?: number;
  maxRows?: number;
  leftIcon?: TIconComponent;
  borderless?: boolean;
  className?: string;
};
