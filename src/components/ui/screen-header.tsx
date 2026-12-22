import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AppIcon } from '@/components/ui/app-icon';
import { Space, Touch } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface ScreenHeaderProps {
  kicker?: string;
  title: string;
  detail?: string;
  onBack?: () => void;
  backLabel?: string;
}

export function ScreenHeader({ kicker, title, detail, onBack, backLabel = 'Voltar' }: ScreenHeaderProps) {
  const theme = useTheme();

  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={backLabel}
          onPress={onBack}
          style={({ pressed }) => [styles.back, { opacity: pressed ? 0.7 : 1 }]}>
          <AppIcon name="back" size={20} color={theme.jade} />
          <ThemedText type="smallBold" themeColor="jade">
            {backLabel}
          </ThemedText>
        </Pressable>
      ) : null}
      {kicker ? (
        <ThemedText type="eyebrow" themeColor="jade">
          {kicker}
        </ThemedText>
      ) : null}
      <ThemedText type="title" accessibilityRole="header" style={styles.title}>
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
    gap: Space[2],
    paddingBottom: Space[2],
  },
  back: {
    minHeight: Touch.min,
    minWidth: Touch.min,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: Space[2],
  },
  title: {
    width: '100%',
  },
});
