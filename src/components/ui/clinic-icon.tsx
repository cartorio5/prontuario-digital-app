import { StyleSheet, View } from 'react-native';

import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ClinicIconName = 'person' | 'record' | 'calendar' | 'document' | 'alert';

/**
 * Marcas geométricas do Clinical Atelier. Funcionam em Android, iOS e web
 * sem fonte de ícone externa.
 */
export function ClinicIcon({ name }: { name: ClinicIconName }) {
  const theme = useTheme();
  const ink = theme.accent;

  return (
    <View accessibilityElementsHidden style={[styles.box, { borderColor: theme.border, backgroundColor: theme.sage }]}>
      {name === 'person' ? (
        <View style={styles.person}>
          <View style={[styles.head, { backgroundColor: ink }]} />
          <View style={[styles.shoulders, { backgroundColor: ink }]} />
        </View>
      ) : null}
      {name === 'record' ? (
        <>
          <View style={[styles.bar, { backgroundColor: ink }]} />
          <View style={[styles.bar, styles.short, { backgroundColor: ink }]} />
        </>
      ) : null}
      {name === 'calendar' ? <View style={[styles.block, { backgroundColor: ink }]} /> : null}
      {name === 'document' ? <View style={[styles.page, { borderColor: ink }]} /> : null}
      {name === 'alert' ? <View style={[styles.diamond, { backgroundColor: theme.warning }]} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 28,
    height: 28,
    borderWidth: 1,
    borderRadius: Radius.indicator,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  person: { alignItems: 'center', gap: 2 },
  head: { width: 8, height: 8, borderRadius: Radius.pill },
  shoulders: { width: 14, height: 5, borderTopLeftRadius: 7, borderTopRightRadius: 7 },
  bar: { width: 14, height: 2, borderRadius: Radius.pill },
  short: { width: 9 },
  block: { width: 12, height: 10, borderRadius: 2 },
  page: { width: 10, height: 14, borderWidth: 2, borderRadius: 2 },
  diamond: { width: 8, height: 8, transform: [{ rotate: '45deg' }] },
});
