import { StyleSheet, Text, View } from 'react-native';

import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface InitialsAvatarProps {
  initials: string;
  size?: number;
  tone?: 'brand' | 'quiet';
}

export function InitialsAvatar({ initials, size = 56, tone = 'brand' }: InitialsAvatarProps) {
  const theme = useTheme();
  const brand = tone === 'brand';

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: brand ? theme.accent : theme.sage,
        },
      ]}>
      <Text
        maxFontSizeMultiplier={1.2}
        style={[
          styles.label,
          {
            color: brand ? theme.onAccent : theme.accent,
            fontFamily: Fonts.sans,
            fontSize: size >= 64 ? 22 : 16,
          },
        ]}>
        {initials}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});
