import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AppIcon } from '@/components/ui/app-icon';
import { Radius, Shadow, Space, Touch } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface GroupedListProps {
  title?: string;
  children: ReactNode;
}

export function GroupedList({ title, children }: GroupedListProps) {
  const theme = useTheme();

  return (
    <View style={styles.group}>
      {title ? (
        <ThemedText type="eyebrow" themeColor="textSecondary" style={styles.title}>
          {title}
        </ThemedText>
      ) : null}
      <View
        style={[
          styles.surface,
          Shadow.card,
          { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        ]}>
        {children}
      </View>
    </View>
  );
}

interface GroupedRowProps {
  label: string;
  value?: string;
  detail?: string;
  onPress?: () => void;
  last?: boolean;
}

export function GroupedRow({ label, value, detail, onPress, last = false }: GroupedRowProps) {
  const theme = useTheme();
  const content = (
    <View style={[styles.row, !last ? { borderBottomWidth: 1, borderBottomColor: theme.border } : null]}>
      <View style={styles.copy}>
        <ThemedText type="small" themeColor="textSecondary">
          {label}
        </ThemedText>
        {value ? <ThemedText type="smallBold">{value}</ThemedText> : null}
        {detail ? (
          <ThemedText type="small" themeColor="textSecondary">
            {detail}
          </ThemedText>
        ) : null}
      </View>
      {onPress ? <AppIcon name="chevron" size={18} color={theme.textSecondary} /> : null}
    </View>
  );

  if (!onPress) {
    return content;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}. ${value}` : label}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.78 : 1, backgroundColor: pressed ? theme.muted : 'transparent' })}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: {
    width: '100%',
    gap: Space[2],
  },
  title: {
    paddingHorizontal: Space[1],
  },
  surface: {
    borderWidth: 1,
    borderRadius: Radius.card,
    overflow: 'hidden',
  },
  row: {
    minHeight: Touch.min,
    paddingHorizontal: Space[4],
    paddingVertical: Space[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space[3],
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
});
