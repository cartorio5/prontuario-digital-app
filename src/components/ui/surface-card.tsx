import { StyleSheet, View, type ViewProps } from 'react-native';

import { Radius, Shadow, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type SurfaceTone = 'neutral' | 'success' | 'warning' | 'danger';

export type SurfaceCardProps = ViewProps & {
  tone?: SurfaceTone;
};

export function SurfaceCard({ tone = 'neutral', style, children, ...rest }: SurfaceCardProps) {
  const theme = useTheme();
  const palette = {
    neutral: { backgroundColor: theme.backgroundElement, borderColor: theme.border },
    success: { backgroundColor: theme.successSurface, borderColor: theme.success },
    warning: { backgroundColor: theme.warningSurface, borderColor: theme.warningSurface },
    danger: { backgroundColor: theme.backgroundElement, borderColor: theme.danger },
  }[tone];

  return (
    <View {...rest} style={[styles.card, Shadow.card, palette, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    gap: Space[2],
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Space[4],
  },
});
