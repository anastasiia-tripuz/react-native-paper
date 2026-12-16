import { Platform, View } from 'react-native';

import { describe, expect, it } from '@jest/globals';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { render, screen } from '../../test-utils';
import { DarkTheme, LightTheme } from '../../theme/schemes';
import type { ColorRole } from '../../theme/types';
import Button from '../Button/Button';
import IconButton from '../IconButton/IconButton';
import type { ColorScheme } from '../Toolbar/tokens';
import Toolbar from '../Toolbar/Toolbar';
import {
  resolveIconColors,
  resolveLabelColor,
} from '../Toolbar/ToolbarColorContext';
import { resolveContainerColor } from '../Toolbar/utils';

type Field =
  | 'container'
  | 'label'
  | 'icon'
  | 'selectedIcon'
  | 'selectedContainer';

const theme = LightTheme;

const iconOf = (icon: string) =>
  screen.getByText(icon, { includeHiddenElements: true });

// The touchable carries the `testID`; the clip view around it paints the
// container, as in the IconButton tests.
const containerOf = (testID: string) => {
  const { parent } = screen.getByTestId(testID);

  if (!parent) {
    throw new Error('Expected the touchable to be wrapped in the clip view.');
  }

  return parent;
};

const ToolbarChildren = () => (
  <>
    <IconButton icon="format-bold" onPress={() => {}} />
    <IconButton icon="format-italic" onPress={() => {}} />
  </>
);

it('renders Toolbar with default props', async () => {
  const tree = (
    await render(
      <Toolbar>
        <ToolbarChildren />
      </Toolbar>
    )
  ).toJSON();
  expect(tree).toMatchSnapshot();
});

it('renders Toolbar with docked variant', async () => {
  const tree = (
    await render(
      <Toolbar variant="docked">
        <ToolbarChildren />
      </Toolbar>
    )
  ).toJSON();
  expect(tree).toMatchSnapshot();
});

it('extends the docked container into the bottom safe-area inset', async () => {
  const tree = (
    await render(
      <SafeAreaInsetsContext.Provider
        value={{ top: 0, left: 0, right: 0, bottom: 34 }}
      >
        <Toolbar variant="docked">
          <ToolbarChildren />
        </Toolbar>
      </SafeAreaInsetsContext.Provider>
    )
  ).toJSON();
  expect(tree).toMatchSnapshot();
});

it('renders Toolbar with vertical orientation', async () => {
  const tree = (
    await render(
      <Toolbar orientation="vertical">
        <ToolbarChildren />
      </Toolbar>
    )
  ).toJSON();
  expect(tree).toMatchSnapshot();
});

it("applies `style` directly to the floating pill's outer (position) layer", async () => {
  const originalPlatform = Platform.OS;
  Platform.OS = 'ios';

  await render(
    <Toolbar testID="floating" style={{ position: 'absolute', top: 5 }}>
      <ToolbarChildren />
    </Toolbar>
  );

  expect(screen.getByTestId('floating')).toHaveStyle({
    position: 'absolute',
    top: 5,
  });

  Platform.OS = originalPlatform;
});

it("lets `style` override the floating pill's internal container styles", async () => {
  await render(
    <Toolbar testID="floating" style={{ height: 200 }}>
      <ToolbarChildren />
    </Toolbar>
  );

  expect(screen.getByTestId('floating')).toHaveStyle({
    height: 200,
  });
});

it("lets `contentContainerStyle` override the pill's fixed cross-axis thickness for full control", async () => {
  const tree = (
    await render(
      <Toolbar contentContainerStyle={{ height: 10 }}>
        <ToolbarChildren />
      </Toolbar>
    )
  ).toJSON();
  expect(tree).toMatchSnapshot();
});

it("applies `style` to the docked variant's self-anchoring container", async () => {
  await render(
    <Toolbar testID="docked" variant="docked" style={{ bottom: 10 }}>
      <ToolbarChildren />
    </Toolbar>
  );

  expect(screen.getByTestId('docked')).toHaveStyle({ bottom: 10 });
});

it.each(['floating', 'docked'] as const)(
  'puts the toolbar role and accessibility props on the %s node that gets testID',
  async (variant) => {
    await render(
      <Toolbar
        variant={variant}
        testID="toolbar"
        aria-label="Formatting"
        aria-labelledby="format-heading"
      >
        <ToolbarChildren />
      </Toolbar>
    );

    const toolbar = screen.getByTestId('toolbar');
    expect(toolbar).toHaveProp('role', 'toolbar');
    expect(toolbar).toHaveProp('aria-label', 'Formatting');
    expect(toolbar).toHaveProp('aria-labelledby', 'format-heading');
  }
);

it('sets aria-orientation from the orientation on web', async () => {
  const originalPlatform = Platform.OS;
  Platform.OS = 'web';

  await render(
    <>
      <Toolbar testID="horizontal">
        <ToolbarChildren />
      </Toolbar>
      <Toolbar testID="vertical" orientation="vertical">
        <ToolbarChildren />
      </Toolbar>
      <Toolbar testID="docked" variant="docked">
        <ToolbarChildren />
      </Toolbar>
    </>
  );

  expect(screen.getByTestId('horizontal')).toHaveProp(
    'aria-orientation',
    'horizontal'
  );
  expect(screen.getByTestId('vertical')).toHaveProp(
    'aria-orientation',
    'vertical'
  );
  expect(screen.getByTestId('docked')).toHaveProp(
    'aria-orientation',
    'horizontal'
  );

  Platform.OS = originalPlatform;
});

it('keeps a docked toolbar horizontal when JavaScript code passes an orientation', async () => {
  const originalPlatform = Platform.OS;
  Platform.OS = 'web';

  await render(
    // @ts-expect-error: the types reject `orientation` on a docked toolbar,
    // so only JavaScript code can pass it
    <Toolbar testID="docked" variant="docked" orientation="vertical">
      <ToolbarChildren />
    </Toolbar>
  );

  expect(screen.getByTestId('docked')).toHaveProp(
    'aria-orientation',
    'horizontal'
  );

  Platform.OS = originalPlatform;
});

it('gives a floating vibrant toolbar and its IconButtons the vibrant colors', async () => {
  await render(
    <Toolbar testID="toolbar" colorScheme="vibrant">
      <ToolbarChildren />
    </Toolbar>
  );

  expect(screen.getByTestId('toolbar')).toHaveStyle({
    backgroundColor: theme.colors.primaryContainer,
  });
  expect(iconOf('format-bold')).toHaveStyle({
    color: theme.colors.onPrimaryContainer,
  });
  expect(iconOf('format-italic')).toHaveStyle({
    color: theme.colors.onPrimaryContainer,
  });
});

it('gives docked toolbars the container color of their colorScheme', async () => {
  await render(
    <>
      <Toolbar testID="vibrant" variant="docked" colorScheme="vibrant">
        <ToolbarChildren />
      </Toolbar>
      <Toolbar testID="standard" variant="docked">
        <ToolbarChildren />
      </Toolbar>
    </>
  );

  expect(screen.getByTestId('vibrant').children[0]).toHaveStyle({
    backgroundColor: theme.colors.primaryContainer,
  });
  expect(screen.getByTestId('standard').children[0]).toHaveStyle({
    backgroundColor: theme.colors.surfaceContainer,
  });
});

it('keeps an explicit iconColor instead of the vibrant default', async () => {
  await render(
    <Toolbar colorScheme="vibrant">
      <IconButton icon="format-bold" iconColor="red" onPress={() => {}} />
      <IconButton icon="format-italic" onPress={() => {}} />
    </Toolbar>
  );

  expect(iconOf('format-bold')).toHaveStyle({ color: 'red' });
  expect(iconOf('format-italic')).toHaveStyle({
    color: theme.colors.onPrimaryContainer,
  });
});

it("defaults a standard IconButton child's iconColor to the toolbar's content color", async () => {
  await render(
    <Toolbar>
      <IconButton icon="format-bold" onPress={() => {}} />
    </Toolbar>
  );

  expect(iconOf('format-bold')).toHaveStyle({
    color: theme.colors.onSurfaceVariant,
  });
});

it('leaves an IconButton child with a non-standard mode uncolored', async () => {
  await render(
    <Toolbar colorScheme="vibrant">
      <IconButton
        icon="format-bold"
        mode="filled"
        testID="filled"
        onPress={() => {}}
      />
    </Toolbar>
  );

  expect(iconOf('format-bold')).toHaveStyle({
    color: theme.colors.onPrimary,
  });
  expect(containerOf('filled')).toHaveStyle({
    backgroundColor: theme.colors.primary,
  });
});

it('recolors IconButtons through a Fragment held in a variable, not just direct children', async () => {
  const fragmentChildren = (
    <>
      <IconButton icon="format-bold" onPress={() => {}} />
      <IconButton icon="format-italic" onPress={() => {}} />
    </>
  );
  await render(<Toolbar colorScheme="vibrant">{fragmentChildren}</Toolbar>);

  expect(iconOf('format-bold')).toHaveStyle({
    color: theme.colors.onPrimaryContainer,
  });
  expect(iconOf('format-italic')).toHaveStyle({
    color: theme.colors.onPrimaryContainer,
  });
});

it('recolors an IconButton nested inside a View, not just direct children', async () => {
  await render(
    <Toolbar colorScheme="vibrant">
      <View>
        <IconButton icon="magnify" testID="wrapped" />
      </View>
    </Toolbar>
  );

  expect(
    screen.getByText('magnify', { includeHiddenElements: true })
  ).toHaveStyle({
    color: theme.colors.onPrimaryContainer,
  });
});

it('recolors a Button nested inside a View, not just direct children', async () => {
  await render(
    <Toolbar colorScheme="vibrant">
      <View>
        <Button mode="text" onPress={() => {}}>
          Done
        </Button>
      </View>
    </Toolbar>
  );

  expect(screen.getByText('Done')).toHaveStyle({
    color: theme.colors.onPrimaryContainer,
  });
});

it("resolves an IconButton child's toolbar colors with its own theme", async () => {
  await render(
    <Toolbar>
      <IconButton
        icon="share"
        theme={{ colors: { onSurfaceVariant: 'red' } }}
        onPress={() => {}}
      />
    </Toolbar>
  );

  expect(
    screen.getByText('share', { includeHiddenElements: true })
  ).toHaveStyle({ color: 'red' });
});

it("resolves a Button child's toolbar label color with its own theme", async () => {
  await render(
    <Toolbar colorScheme="vibrant">
      <Button
        mode="text"
        theme={{ colors: { onPrimaryContainer: 'blue' } }}
        onPress={() => {}}
      >
        Done
      </Button>
    </Toolbar>
  );

  expect(screen.getByText('Done')).toHaveStyle({ color: 'blue' });
});

const selectedCases: Array<[ColorScheme, ColorRole, ColorRole]> = [
  ['standard', 'secondaryContainer', 'onSecondaryContainer'],
  ['vibrant', 'surfaceContainer', 'onSurface'],
];

it.each(selectedCases)(
  'gives a selected IconButton child in a %s toolbar the selected colors',
  async (colorScheme, container, icon) => {
    await render(
      <Toolbar colorScheme={colorScheme}>
        <IconButton
          selected
          icon="format-bold"
          testID="selected"
          onPress={() => {}}
        />
      </Toolbar>
    );

    expect(containerOf('selected')).toHaveStyle({
      backgroundColor: theme.colors[container],
    });
    expect(iconOf('format-bold')).toHaveStyle({ color: theme.colors[icon] });
  }
);

it('gives a disabled, selected IconButton child the disabled treatment instead of its selected color', async () => {
  await render(
    <Toolbar>
      <IconButton
        selected
        disabled
        icon="format-bold"
        testID="disabled"
        onPress={() => {}}
      />
    </Toolbar>
  );

  expect(iconOf('format-bold')).toHaveStyle({
    color: theme.colors.onSurface,
  });
  expect(containerOf('disabled')).not.toHaveStyle({
    backgroundColor: theme.colors.secondaryContainer,
  });
});

it("leaves a selected IconButton child's explicit containerColor untouched", async () => {
  await render(
    <Toolbar colorScheme="vibrant">
      <IconButton
        selected
        icon="format-bold"
        containerColor="red"
        testID="selected"
        onPress={() => {}}
      />
    </Toolbar>
  );

  expect(containerOf('selected')).toHaveStyle({ backgroundColor: 'red' });
});

it('defaults a mode="text" Button child\'s textColor to the toolbar\'s content color', async () => {
  await render(
    <>
      <Toolbar>
        <Button mode="text" onPress={() => {}}>
          Standard
        </Button>
      </Toolbar>
      <Toolbar colorScheme="vibrant">
        <Button mode="text" onPress={() => {}}>
          Vibrant
        </Button>
      </Toolbar>
    </>
  );

  expect(screen.getByText('Standard')).toHaveStyle({
    color: theme.colors.onSurfaceVariant,
  });
  expect(screen.getByText('Vibrant')).toHaveStyle({
    color: theme.colors.onPrimaryContainer,
  });
});

it('leaves a Button child with a mode other than text uncolored', async () => {
  await render(
    <Toolbar colorScheme="vibrant">
      <Button mode="outlined" onPress={() => {}}>
        Done
      </Button>
    </Toolbar>
  );

  expect(screen.getByText('Done')).toHaveStyle({
    color: theme.colors.onSurfaceVariant,
  });
});

it("leaves a Button child's explicit textColor/buttonColor untouched", async () => {
  await render(
    <Toolbar colorScheme="vibrant">
      <Button mode="text" textColor="red" onPress={() => {}}>
        Explicit text
      </Button>
      <Button mode="text" buttonColor="blue" onPress={() => {}}>
        Explicit button
      </Button>
    </Toolbar>
  );

  expect(screen.getByText('Explicit text')).toHaveStyle({ color: 'red' });
  expect(screen.getByText('Explicit button')).toHaveStyle({
    color: theme.colors.primary,
  });
});

// `theme.colors` values are `rgba(r, g, b, 1)` strings convert to hex to
// compare against the design spec's hex values directly.
const toHex = (rgba: unknown) => {
  const [r, g, b] = (String(rgba).match(/\d+/g) ?? []).map(Number);
  return (
    '#' +
    [r, g, b]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
};

describe('color resolution across light/dark themes', () => {
  const light = LightTheme;
  const dark = DarkTheme;

  const cases: Array<[ColorScheme, 'light' | 'dark', Field, string]> = [
    ['standard', 'light', 'container', '#F3EDF7'],
    ['standard', 'dark', 'container', '#211F26'],
    ['standard', 'light', 'icon', '#49454F'],
    ['standard', 'dark', 'icon', '#CAC4D0'],
    ['standard', 'light', 'label', '#49454F'],
    ['standard', 'dark', 'label', '#CAC4D0'],
    ['standard', 'light', 'selectedContainer', '#E8DEF8'],
    ['standard', 'dark', 'selectedContainer', '#4A4458'],
    ['standard', 'light', 'selectedIcon', '#1D192B'],
    ['standard', 'dark', 'selectedIcon', '#E8DEF8'],
    ['vibrant', 'light', 'container', '#EADDFF'],
    ['vibrant', 'dark', 'container', '#4F378B'],
    ['vibrant', 'light', 'icon', '#21005D'],
    ['vibrant', 'dark', 'icon', '#EADDFF'],
    ['vibrant', 'light', 'label', '#21005D'],
    ['vibrant', 'dark', 'label', '#EADDFF'],
    ['vibrant', 'light', 'selectedContainer', '#F3EDF7'],
    ['vibrant', 'dark', 'selectedContainer', '#211F26'],
    ['vibrant', 'light', 'selectedIcon', '#1D1B20'],
    ['vibrant', 'dark', 'selectedIcon', '#E6E0E9'],
  ];

  it.each(cases)(
    'resolves %s %s %s to %s',
    (colorScheme, mode, field, expectedHex) => {
      const theme = mode === 'dark' ? dark : light;
      const resolved =
        field === 'container'
          ? resolveContainerColor({ theme, colorScheme })
          : field === 'label'
            ? resolveLabelColor({ theme, colorScheme })
            : field === 'selectedContainer'
              ? resolveIconColors({ theme, colorScheme, selected: true })
                  .containerColor
              : field === 'selectedIcon'
                ? resolveIconColors({ theme, colorScheme, selected: true })
                    .iconColor
                : resolveIconColors({ theme, colorScheme, selected: false })
                    .iconColor;

      expect(toHex(resolved)).toBe(expectedHex);
    }
  );
});
