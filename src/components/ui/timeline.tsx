import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Shadow, Space } from '@/constants/theme';
import type { TimelineEntry } from '@/features/clinical/models';
import { useTheme } from '@/hooks/use-theme';

interface TimelineProps {
  entries: readonly TimelineEntry[] | readonly { id?: string; when: string; text: string }[];
}

export function Timeline({ entries }: TimelineProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.card,
        Shadow.card,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
      ]}>
      <View style={[styles.rail, { borderLeftColor: theme.jade }]}>
        {entries.map((entry, index) => (
          <View key={entry.id ?? `${entry.when}-${index}`} style={styles.event}>
            <View style={[styles.dot, { backgroundColor: theme.jade, borderColor: theme.backgroundElement }]} />
            <ThemedText type="eyebrow" themeColor="textSecondary">
              {entry.when}
            </ThemedText>
            <ThemedText>{entry.text}</ThemedText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Space[4],
  },
  rail: {
    marginLeft: Space[2],
    borderLeftWidth: 2,
    gap: Space[5],
    paddingLeft: Space[5],
  },
  event: {
    gap: Space[1],
  },
  dot: {
    position: 'absolute',
    left: -27,
    top: 4,
    width: 10,
    height: 10,
    borderWidth: 2,
    borderRadius: Radius.pill,
  },
});
