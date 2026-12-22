/**
 * Clinical Minimal.
 * Fundo off-white, petróleo na ação e no acento, grafite no modo escuro.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#17252B',
    background: '#F7F8FA',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E7F0EE',
    textSecondary: '#5B6B76',
    accent: '#103E3A',
    onAccent: '#F7F8FA',
    danger: '#8E3B3B',
    border: '#E2E8F0',
    success: '#0E5A3A',
    onSuccess: '#F4FBF7',
    successSurface: '#E5F2EA',
    warning: '#7A3E12',
    onWarning: '#FFF8F1',
    warningSurface: '#F8EFE4',
    jade: '#18766A',
    sage: '#E7F0EE',
    champagne: '#D3B894',
    info: '#1F4E5F',
    onInfo: '#F4FBFC',
    infoSurface: '#E7F1F4',
    muted: '#EEF2F5',
  },
  dark: {
    text: '#F4F6F8',
    background: '#121416',
    backgroundElement: '#1C2024',
    backgroundSelected: '#24302E',
    textSecondary: '#94A3B8',
    accent: '#8FCBBF',
    onAccent: '#10211E',
    danger: '#F0C2BC',
    border: '#2C333A',
    success: '#9DCEB8',
    onSuccess: '#10241A',
    successSurface: '#16362C',
    warning: '#F0B089',
    onWarning: '#2A1810',
    warningSurface: '#3A2A22',
    jade: '#8FCBBF',
    sage: '#24302E',
    champagne: '#C4A574',
    info: '#B7D4DE',
    onInfo: '#102026',
    infoSurface: '#1A3038',
    muted: '#181C20',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'System',
    serif: 'System',
    rounded: 'System',
    mono: 'Menlo',
  },
  default: {
    sans: 'sans-serif',
    serif: 'sans-serif',
    rounded: 'sans-serif',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-display)',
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

export const Radius = {
  control: 12,
  card: 16,
  modal: 22,
  indicator: 8,
  pill: 999,
} as const;

export const TypeScale = {
  display: { fontSize: 32, lineHeight: 38, fontWeight: '700' as const },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const },
  subtitle: { fontSize: 20, lineHeight: 26, fontWeight: '600' as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '500' as const },
  reading: { fontSize: 16, lineHeight: 25, fontWeight: '500' as const },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' as const },
  meta: { fontSize: 14, lineHeight: 20, fontWeight: '500' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '700' as const },
} as const;

export const Touch = {
  min: 48,
  field: 56,
  tabBar: 64,
  row: 64,
} as const;

export const Motion = {
  fast: 180,
  base: 220,
} as const;

export const Shadow = {
  card: {
    shadowColor: '#17252B',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 640;
