import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AppIcon } from '@/components/ui/app-icon';
import { StatusBadge } from '@/components/ui/status-badge';
import { Radius, Space, Touch } from '@/constants/theme';
import type { PatientSummary } from '@/features/clinical/models';
import { useTheme } from '@/hooks/use-theme';

interface PersonRowProps {
  person: PatientSummary;
  onPress?: () => void;
  last?: boolean;
}

export function PersonRow({ person, onPress, last = false }: PersonRowProps) {
  const theme = useTheme();
  const body = (
    <View style={[styles.row, last ? null : { borderBottomWidth: 1, borderBottomColor: theme.border }]}>
      <View style={[styles.initials, { backgroundColor: theme.sage }]}>
        <ThemedText type="smallBold" themeColor="accent">
          {person.initials}
        </ThemedText>
      </View>
      <View style={styles.copy}>
        <ThemedText type="smallBold">{person.name}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {person.focus} · {person.nextVisit}
        </ThemedText>
      </View>
      <StatusBadge label={person.status} tone={person.statusTone} />
      {onPress ? <AppIcon name="chevron" size={18} color={theme.textSecondary} /> : null}
    </View>
  );

  if (!onPress) {
    return body;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={person.name}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.78 : 1 })}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    minHeight: Touch.row,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space[3],
    paddingHorizontal: Space[4],
    paddingVertical: Space[3],
  },
  initials: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
});
