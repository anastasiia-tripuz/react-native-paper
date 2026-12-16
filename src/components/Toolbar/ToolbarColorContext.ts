import * as React from 'react';
import type { ColorValue } from 'react-native';

import { ToolbarTokens } from './tokens';
import type { ColorScheme } from './tokens';
import type { InternalTheme } from '../../theme/types';

export const resolveColors = (colorScheme: ColorScheme) =>
  colorScheme === 'vibrant'
    ? ToolbarTokens.vibrantColors
    : ToolbarTokens.standardColors;

export const resolveIconColors = ({
  theme,
  colorScheme,
  selected,
}: {
  theme: InternalTheme;
  colorScheme: ColorScheme;
  selected: boolean;
}): { iconColor: ColorValue; containerColor?: ColorValue } => {
  const roles = resolveColors(colorScheme);

  return selected
    ? {
        iconColor: theme.colors[roles.selectedIcon],
        containerColor: theme.colors[roles.selectedButtonContainer],
      }
    : { iconColor: theme.colors[roles.icon] };
};

export const resolveLabelColor = ({
  theme,
  colorScheme,
}: {
  theme: InternalTheme;
  colorScheme: ColorScheme;
}): ColorValue => theme.colors[resolveColors(colorScheme).label];

/**
 * Lets an `IconButton`/`Button` pick up the enclosing `Toolbar`'s
 * `colorScheme` (e.g. `vibrant`) without it being passed down explicitly.
 * Only the scheme is shared: each button resolves its colors with its own
 * `theme`, so a `theme` prop on the button still applies.
 */
export const ToolbarColorContext = React.createContext<ColorScheme | null>(
  null
);
