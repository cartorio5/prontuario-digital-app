import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface AuthButtonProps {
  label: string;
  onPress: () => void;
  busy?: boolean;
  disabled?: boolean;
  emphasis?: 'primary' | 'quiet';
}

export function AuthButton({
  label,
  onPress,
  busy = false,
  disabled = false,
  emphasis = 'primary',
}: AuthButtonProps) {
  const theme = useTheme();
  const inactive = busy || disabled;
  const quiet = emphasis === 'quiet';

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
          backgroundColor: quiet ? 'transparent' : theme.accent,
          borderColor: theme.accent,
          borderWidth: quiet ? 1 : 0,
          opacity: inactive ? 0.6 : pressed ? 0.85 : 1,
        },
      ]}>
      {busy ? <ActivityIndicator color={theme.onAccent} /> : null}
      <ThemedText type="smallBold" themeColor={quiet ? 'accent' : undefined} style={quiet ? undefined : { color: theme.onAccent }}>
        {busy ? 'Aguarde' : label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    minWidth: 48,
    borderRadius: Radius.control,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
  },
});
