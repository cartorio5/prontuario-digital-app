import { StyleSheet, Text, View } from 'react-native';

import { Fonts, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface BrandLockupProps {
  compact?: boolean;
}

export function BrandLockup({ compact = false }: BrandLockupProps) {
  const theme = useTheme();
  const size = compact ? 36 : 48;

  return (
    <View style={styles.lockup}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.mark,
          {
            width: size,
            height: size,
            borderRadius: Radius.control,
            backgroundColor: theme.accent,
          },
        ]}>
        <Text style={[styles.monogram, { color: theme.onAccent, fontFamily: Fonts.sans, fontSize: compact ? 13 : 16 }]}>
          CA
        </Text>
      </View>
      <View style={[styles.rule, { backgroundColor: theme.border }]} />
      <View style={styles.copy}>
        <Text
          maxFontSizeMultiplier={1.4}
          style={[styles.name, { color: theme.text, fontFamily: Fonts.sans, fontSize: compact ? 16 : 18 }]}>
          Prontuário Digital
        </Text>
        <Text
          maxFontSizeMultiplier={1.4}
          style={[styles.atelier, { color: theme.textSecondary, fontFamily: Fonts.sans }]}>
          CLINICAL MINIMAL
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lockup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  monogram: {
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  rule: {
    width: 1,
    height: 28,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  name: {
    lineHeight: 24,
    fontWeight: '700',
  },
  atelier: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
    letterSpacing: 1.8,
  },
});
