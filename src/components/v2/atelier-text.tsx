import { Text, type TextProps, type TextStyle } from 'react-native';

import { Fonts, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type AtelierTone = 'display' | 'title' | 'section' | 'body' | 'label' | 'meta' | 'action';

interface AtelierTextProps extends TextProps {
  tone?: AtelierTone;
  color?: ThemeColor;
}

const TONE: Record<AtelierTone, TextStyle> = {
  display: { fontSize: 34, lineHeight: 40, fontWeight: '700', letterSpacing: -0.6 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.4 },
  section: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '500' },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '700' },
  meta: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
  action: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
};

export function AtelierText({
  tone = 'body',
  color = 'text',
  style,
  ...rest
}: AtelierTextProps) {
  const theme = useTheme();

  return (
    <Text
      maxFontSizeMultiplier={1.4}
      style={[{ color: theme[color], fontFamily: Fonts.sans }, TONE[tone], style]}
      {...rest}
    />
  );
}
