import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AppIcon } from '@/components/ui/app-icon';
import { Radius, Space, Touch } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface IndexRowProps {
  label: string;
  detail?: string;
  actionLabel?: string;
  onPress?: () => void;
}

export function IndexRow({ label, detail, actionLabel = 'Abrir', onPress }: IndexRowProps) {
  const theme = useTheme();
  const content = (
    <View
      style={[
        styles.row,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
      ]}>
      <View style={styles.copy}>
        <ThemedText type="smallBold">{label}</ThemedText>
        {detail ? (
          <ThemedText type="small" themeColor="textSecondary">
            {detail}
          </ThemedText>
        ) : null}
      </View>
      {onPress ? (
        <View style={styles.action}>
          <ThemedText type="smallBold" themeColor="jade">
            {actionLabel}
          </ThemedText>
          <AppIcon name="chevron" size={18} color={theme.jade} />
        </View>
      ) : null}
    </View>
  );

  if (!onPress) {
    return content;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}. ${actionLabel}`}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.78 : 1 })}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: Touch.row,
    borderWidth: 1,
    borderRadius: Radius.card,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space[3],
    paddingHorizontal: Space[4],
    paddingVertical: Space[3],
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space[1],
  },
});
