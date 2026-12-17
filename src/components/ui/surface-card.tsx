import { StyleSheet, View, type ViewProps } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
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
    warning: { backgroundColor: theme.warningSurface, borderColor: theme.warning },
    danger: { backgroundColor: theme.backgroundElement, borderColor: theme.danger },
  }[tone];

  return (
    <View {...rest} style={[styles.card, palette, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Spacing.four,
    alignItems: 'flex-start',
  },
});
