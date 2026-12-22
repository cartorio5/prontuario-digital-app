import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AppIcon } from '@/components/ui/app-icon';
import { Radius, Spacing, Touch } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  busy?: boolean;
}

export function PrimaryButton({ label, onPress, disabled = false, busy = false }: PrimaryButtonProps) {
  const theme = useTheme();
  const inactive = disabled || busy;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: theme.accent,
          opacity: inactive ? 0.6 : pressed ? 0.85 : 1,
        },
      ]}>
      {busy ? <ActivityIndicator color={theme.onAccent} /> : null}
      <ThemedText type="smallBold" style={{ color: theme.onAccent, fontSize: 16, lineHeight: 22 }}>
        {label}
      </ThemedText>
      {!busy ? (
        <View style={styles.arrow}>
          <AppIcon name="arrow" size={18} color={theme.onAccent} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: Touch.field,
    minWidth: 48,
    borderRadius: Radius.card,
    paddingHorizontal: Spacing.three,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  arrow: {
    marginLeft: 2,
  },
});
