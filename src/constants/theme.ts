/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

/**
 * Clinical Atelier.
 * O champanhe é só detalhe gráfico. Alerta usa argila, nunca dourado.
 * O texto secundário foi escurecido de #657670 para #5C6E68 para manter contraste no marfim.
 */
export const Colors = {
  light: {
    text: '#192925',
    background: '#F7F6F1',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#DDE9E1',
    textSecondary: '#5C6E68',
    accent: '#103E3A',
    onAccent: '#F7F6F1',
    danger: '#8E3B3B',
    border: '#DFE7E2',
    success: '#0E5A3A',
    onSuccess: '#F4FBF7',
    successSurface: '#E5F2EA',
    warning: '#7A3E12',
    onWarning: '#FFF8F1',
    warningSurface: '#F8EFE4',
    jade: '#18766A',
    sage: '#DDE9E1',
    champagne: '#D3B894',
    info: '#1F4E5F',
    onInfo: '#F4FBFC',
    infoSurface: '#E7F1F4',
    muted: '#F0F4F0',
  },
  dark: {
    text: '#F4F1EA',
    background: '#0C1614',
    backgroundElement: '#162421',
    backgroundSelected: '#243833',
    textSecondary: '#A8B7B1',
    accent: '#8FCBBF',
    onAccent: '#10211E',
    danger: '#F0C2BC',
    border: '#314843',
    success: '#9DCEB8',
    onSuccess: '#10241A',
    successSurface: '#16362C',
    warning: '#F0B089',
    onWarning: '#2A1810',
    warningSurface: '#3A2A22',
    jade: '#8FCBBF',
    sage: '#243833',
    champagne: '#C4A574',
    info: '#B7D4DE',
    onInfo: '#102026',
    infoSurface: '#1A3038',
    muted: '#12201C',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'System',
    serif: 'Georgia',
    rounded: 'System',
    mono: 'Menlo',
  },
  default: {
    sans: 'sans-serif',
    serif: 'serif',
    rounded: 'sans-serif',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

/** Escala de 4 dp usada pelo Clinical Atelier 2.0. */
export const Space = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;

/** Raios em dp. Campo, cartão, modal e indicador não compartilham o mesmo valor. */
export const Radius = {
  control: 12,
  card: 16,
  modal: 22,
  indicator: 8,
  pill: 999,
} as const;

export const TypeScale = {
  display: { fontSize: 34, lineHeight: 40, fontWeight: '600' as const },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '600' as const },
  subtitle: { fontSize: 20, lineHeight: 28, fontWeight: '600' as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '500' as const },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '700' as const },
  meta: { fontSize: 13, lineHeight: 18, fontWeight: '500' as const },
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
