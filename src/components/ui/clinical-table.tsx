import { ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Shadow, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface ClinicalTableProps {
  columns: readonly string[];
  rows: readonly (readonly string[])[];
}

export function ClinicalTable({ columns, rows }: ClinicalTableProps) {
  const theme = useTheme();

  return (
    <View style={styles.wrap}>
      <ThemedText type="small" themeColor="textSecondary">
        Deslize a tabela para o lado se as colunas não couberem.
      </ThemedText>
      <ScrollView horizontal showsHorizontalScrollIndicator style={styles.scroll}>
        <View
          style={[
            styles.table,
            Shadow.card,
            { borderColor: theme.border, backgroundColor: theme.backgroundElement },
          ]}>
          <View style={[styles.row, { backgroundColor: theme.muted }]}>
            {columns.map((column) => (
              <ThemedText key={column} type="eyebrow" style={styles.cell}>
                {column}
              </ThemedText>
            ))}
          </View>
          {rows.map((row) => (
            <View key={row.join('|')} style={[styles.row, { borderTopColor: theme.border }]}>
              {row.map((cell, index) => (
                <ThemedText key={`${cell}-${index}`} type="small" style={styles.cell}>
                  {cell}
                </ThemedText>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    maxWidth: '100%',
    gap: Space[2],
    overflow: 'hidden',
  },
  scroll: {
    width: '100%',
  },
  table: {
    borderWidth: 1,
    borderRadius: Radius.card,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'transparent',
  },
  cell: {
    width: 168,
    paddingHorizontal: Space[3],
    paddingVertical: Space[3],
  },
});
