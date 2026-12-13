import { CSSProperties, ReactNode } from 'react';
import { BorderProps, FlexboxProps, LayoutProps, PositionProps, SpaceProps } from 'styled-system';

import { TSpacing, TTheme, TThemePrimitives } from 'theme/theme.types';

export type TBoxStyleProps = SpaceProps<TTheme> &
  LayoutProps<TTheme> &
  FlexboxProps<TTheme> &
  PositionProps<TTheme> &
  Omit<
    BorderProps<TTheme>,
    'borderColor' | 'borderRadius' | 'borderWidth' | 'borderBottomWidth'
  > & {
    borderWidth?: number;
    borderBottomWidth?: number;
    backgroundColor?: keyof TThemePrimitives;
    borderColor?: keyof TThemePrimitives;
    borderRadius?: number;
    gap?: TSpacing;
    cursor?: CSSProperties['cursor'];
    opacity?: number;
    selectable?: boolean;
  };

export type TBoxProps = TBoxStyleProps & {
  children?: ReactNode;
  className?: string;
  id?: string;
  style?: CSSProperties;
};
