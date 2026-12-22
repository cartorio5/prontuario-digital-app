import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Fonts, Radius, Space, TypeScale } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface BrandBandProps {
  greeting: string;
  summary: string;
}

export function BrandBand({ greeting, summary }: BrandBandProps) {
  const theme = useTheme();

  return (
    <View style={[styles.band, { backgroundColor: theme.accent }]}>
      <View style={[styles.rule, { backgroundColor: theme.champagne }]} />
      <ThemedText
        accessibilityRole="header"
        style={[styles.greeting, { color: theme.onAccent, fontFamily: Fonts.sans }]}>
        {greeting}
      </ThemedText>
      <ThemedText type="small" style={{ color: theme.onAccent }}>
        {summary}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    alignSelf: 'stretch',
    gap: Space[2],
    borderRadius: Radius.card,
    paddingHorizontal: Space[4],
    paddingVertical: Space[4],
  },
  rule: {
    width: 36,
    height: 2,
    borderRadius: 999,
  },
  greeting: {
    fontSize: TypeScale.display.fontSize,
    lineHeight: TypeScale.display.lineHeight,
    fontWeight: '600',
  },
});
