import { StyleSheet, View } from 'react-native';

import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface SkeletonBlockProps {
  width?: number | `${number}%`;
  height?: number;
}

export function SkeletonBlock({ width = '100%', height = 14 }: SkeletonBlockProps) {
  const theme = useTheme();

  return (
    <View
      accessibilityElementsHidden
      style={[styles.block, { width, height, backgroundColor: theme.sage }]}
    />
  );
}

const styles = StyleSheet.create({
  block: {
    borderRadius: Radius.control,
  },
});
