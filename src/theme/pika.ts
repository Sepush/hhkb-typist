import type { ComponentOptions, FontConfig, ThemeMode, ThemeOverrides } from '@pika-lab/react';

export const pikaFonts: FontConfig = {
  sans: 'var(--font-sans)',
  heading: 'var(--font-sans)',
  mono: 'var(--font-mono)',
};

export const pikaComponentOptions: ComponentOptions = {
  ScrollArea: {
    size: 'small',
    trigger: 'scroll',
    overscroll: 'none',
  },
  Kbd: {
    size: 'medium',
  },
};

const SHARED_OVERRIDES: ThemeOverrides = {
  '--p-common-border-radius': '8px',
  '--p-kbd-font-family': 'var(--font-mono)',
  '--p-kbd-font-weight': '600',
  '--p-kbd-font-size-medium': '11px',
  '--p-kbd-font-size-small': '11px',
  '--p-kbd-height': '22px',
  '--p-kbd-padding-x': '.5em',
  '--p-kbd-radius': '5px',
  '--p-kbd-border-width': '1px',
  '--p-kbd-combo-gap': '4px',
  '--p-kbd-background': 'var(--pw-alias-bg-raised)',
  '--p-kbd-color': 'var(--pw-alias-label-primary)',
  '--p-kbd-border-color': 'var(--pw-alias-border-neutral)',
};

export function getPikaThemeOverrides(mode: ThemeMode): ThemeOverrides {
  if (mode === 'dark') {
    return {
      ...SHARED_OVERRIDES,
      '--p-seed-primary': '#e06545',
      '--p-seed-primary-hover': '#ec7758',
      '--p-seed-primary-pressed': '#c95031',
      '--p-seed-primary-suppl': '#c95031',
      '--p-seed-accent': '#e06545',
      '--p-seed-accent-hover': '#ec7758',
      '--p-seed-accent-pressed': '#c95031',
      '--p-seed-accent-suppl': '#c95031',
      '--p-seed-info': '#4c94ff',
      '--p-seed-info-hover': '#68a5ff',
      '--p-seed-info-pressed': '#2f7be8',
      '--p-seed-info-suppl': '#2f7be8',
      '--p-kbd-box-shadow': '0 1.5px 0 rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
      '--p-kbd-border-color': 'var(--pw-alias-border-strong)',
    };
  }

  return {
    ...SHARED_OVERRIDES,
    '--p-seed-primary': '#d95736',
    '--p-seed-primary-hover': '#e46949',
    '--p-seed-primary-pressed': '#c34828',
    '--p-seed-primary-suppl': '#c34828',
    '--p-seed-accent': '#d95736',
    '--p-seed-accent-hover': '#e46949',
    '--p-seed-accent-pressed': '#c34828',
    '--p-seed-accent-suppl': '#c34828',
    '--p-seed-info': '#2f7bf0',
    '--p-seed-info-hover': '#4c90f5',
    '--p-seed-info-pressed': '#1f66d4',
    '--p-seed-info-suppl': '#1f66d4',
    '--p-kbd-box-shadow': '0 1.5px 0 rgba(30, 27, 20, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
  };
}
