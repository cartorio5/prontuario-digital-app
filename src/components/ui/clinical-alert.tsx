import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AppIcon } from '@/components/ui/app-icon';
import { Radius, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface ClinicalAlertProps {
  label: string;
  detail: string;
}

export function ClinicalAlert({ label, detail }: ClinicalAlertProps) {
  const theme = useTheme();

  return (
    <View
      accessibilityRole="alert"
      style={[styles.alert, { backgroundColor: theme.warningSurface, borderColor: theme.warningSurface }]}>
      <AppIcon name="alert" color={theme.warning} />
      <View style={styles.copy}>
        <ThemedText type="smallBold" themeColor="warning">
          {label}
        </ThemedText>
        <ThemedText type="small">{detail}</ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  alert: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Space[3],
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Space[4],
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: Space[1],
  },
});
