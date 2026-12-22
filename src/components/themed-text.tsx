import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, TypeScale, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?:
    | 'default'
    | 'title'
    | 'small'
    | 'smallBold'
    | 'subtitle'
    | 'link'
    | 'linkPrimary'
    | 'code'
    | 'brand'
    | 'eyebrow'
    | 'meta'
    | 'reading';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return (
    <Text
      maxFontSizeMultiplier={1.4}
      style={[{ color: theme[themeColor ?? 'text'] }, styles[type], style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  small: {
    fontSize: TypeScale.meta.fontSize,
    lineHeight: TypeScale.meta.lineHeight,
    fontWeight: 500,
  },
  smallBold: {
    fontSize: TypeScale.meta.fontSize,
    lineHeight: TypeScale.meta.lineHeight,
    fontWeight: 700,
  },
  default: {
    fontSize: TypeScale.body.fontSize,
    lineHeight: TypeScale.body.lineHeight,
    fontWeight: 500,
  },
  reading: {
    fontSize: TypeScale.reading.fontSize,
    lineHeight: TypeScale.reading.lineHeight,
    fontWeight: 500,
  },
  title: {
    fontFamily: Fonts.sans,
    fontSize: TypeScale.title.fontSize,
    lineHeight: TypeScale.title.lineHeight,
    fontWeight: 700,
  },
  subtitle: {
    fontSize: TypeScale.subtitle.fontSize,
    lineHeight: TypeScale.subtitle.lineHeight,
    fontWeight: 600,
  },
  brand: {
    fontFamily: Fonts.sans,
    fontSize: TypeScale.title.fontSize,
    lineHeight: TypeScale.title.lineHeight,
    fontWeight: 700,
  },
  eyebrow: {
    fontSize: TypeScale.caption.fontSize,
    lineHeight: TypeScale.caption.lineHeight,
    fontWeight: 700,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  meta: {
    fontSize: TypeScale.meta.fontSize,
    lineHeight: TypeScale.meta.lineHeight,
    fontWeight: 500,
  },
  link: {
    lineHeight: 30,
    fontSize: 14,
  },
  linkPrimary: {
    lineHeight: 30,
    fontSize: 14,
  },
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: 700 }) ?? 500,
    fontSize: 12,
  },
});
