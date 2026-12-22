import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { AtelierText } from '@/components/v2/atelier-text';
import { Radius, Space, Touch } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface LoginButtonProps {
  label: string;
  onPress: () => void;
  busy?: boolean;
  emphasis?: 'primary' | 'quiet';
}

export function LoginButton({
  label,
  onPress,
  busy = false,
  emphasis = 'primary',
}: LoginButtonProps) {
  const theme = useTheme();
  const quiet = emphasis === 'quiet';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: busy, busy }}
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: quiet ? 'transparent' : theme.accent,
          borderColor: theme.accent,
          borderWidth: quiet ? 1 : 0,
          opacity: busy ? 0.6 : pressed ? 0.88 : 1,
        },
      ]}>
      {busy ? <ActivityIndicator color={quiet ? theme.accent : theme.onAccent} /> : null}
      <AtelierText
        tone="action"
        style={{
          color: quiet ? theme.accent : theme.onAccent,
          fontSize: 16,
          lineHeight: 22,
        }}>
        {busy ? (label === 'Entrar' ? 'Entrando' : 'Aguarde') : label}
      </AtelierText>
      {!busy && !quiet ? (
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
    borderRadius: Radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: Space[2],
    paddingHorizontal: Space[4],
  },
  arrow: {
    marginLeft: Space[1],
  },
});
