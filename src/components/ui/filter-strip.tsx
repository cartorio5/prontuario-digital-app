import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Space, Touch } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface FilterStripProps {
  items: readonly string[];
  selected: string;
  onSelect: (value: string) => void;
}

export function FilterStrip({ items, selected, onSelect }: FilterStripProps) {
  const theme = useTheme();

  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={styles.row}>
        {items.map((item) => {
          const active = item === selected;
          return (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => onSelect(item)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? theme.accent : theme.backgroundElement,
                  borderColor: active ? theme.accent : theme.border,
                },
              ]}>
              <ThemedText type="smallBold" style={{ color: active ? theme.onAccent : theme.text }}>
                {item}
              </ThemedText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    maxWidth: '100%',
    overflow: 'hidden',
  },
  scroll: {
    width: '100%',
    flexGrow: 0,
  },
  row: {
    flexDirection: 'row',
    gap: Space[2],
    paddingVertical: Space[1],
  },
  chip: {
    minHeight: Touch.min,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: Space[4],
    alignItems: 'center',
    justifyContent: 'center',
  },
});
