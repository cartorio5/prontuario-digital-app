import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { ThemedText } from '@/components/themed-text';
import { Radius, Space } from '@/constants/theme';
import { VISUAL_DEMO_LABEL } from '@/features/demonstracao/catalog';
import { useTheme } from '@/hooks/use-theme';

interface DemoNoticeProps {
  children?: string;
  compact?: boolean;
}

export function DemoNotice({ children, compact = false }: DemoNoticeProps) {
  const theme = useTheme();
  const text = children ?? `${VISUAL_DEMO_LABEL}. Dados fictícios, sem gravação e sem validade jurídica.`;

  return (
    <View
      accessibilityRole="text"
      style={[
        styles.notice,
        {
          backgroundColor: theme.warningSurface,
          borderColor: theme.warningSurface,
        },
      ]}>
      <AppIcon name="alert" size={compact ? 18 : 20} color={theme.warning} />
      <View style={styles.copy}>
        {compact ? null : (
          <ThemedText type="smallBold" themeColor="warning">
            Modo demonstração
          </ThemedText>
        )}
        <ThemedText type="small" themeColor="textSecondary">
          {text}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Space[3],
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Space[3],
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
});
