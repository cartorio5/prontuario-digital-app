import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Space } from '@/constants/theme';

interface SectionHeaderProps {
  title: string;
  detail?: string;
}

export function SectionHeader({ title, detail }: SectionHeaderProps) {
  return (
    <View style={styles.header}>
      <ThemedText type="subtitle" accessibilityRole="header">
        {title}
      </ThemedText>
      {detail ? (
        <ThemedText type="small" themeColor="textSecondary">
          {detail}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: Space[1],
  },
});
