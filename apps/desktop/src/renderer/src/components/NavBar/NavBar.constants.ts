import NavItem from 'enums/NavItem';

import { TNavBarItemSizeMap } from './NavBar.types';

export const NAV_BAR_WIDTH = 240;

export const NAV_BAR_ITEMS: NavItem[] = [NavItem.NOTES, NavItem.GROUPS, NavItem.SOURCES];

export const NAV_BAR_FOOTER_ITEMS: NavItem[] = [NavItem.SETTINGS];

export const NAV_BAR_ITEM_SIZE_MAP: TNavBarItemSizeMap = {
  medium: { iconSize: 20, paddingY: 8, textVariant: 'body' },
  small: { iconSize: 16, paddingY: 8, textVariant: 'body' },
};
