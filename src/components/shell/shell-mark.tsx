import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

interface ShellMarkProps {
  kind: 'inicio' | 'pacientes' | 'registro' | 'documentos' | 'configuracoes';
  selected: boolean;
}

export function ShellMark({ kind, selected }: ShellMarkProps) {
  const theme = useTheme();
  const color = selected ? theme.accent : theme.textSecondary;

  if (kind === 'inicio') {
    return (
      <View accessibilityElementsHidden style={styles.frame}>
        <View style={[styles.roof, { backgroundColor: color }]} />
        <View style={[styles.house, { borderColor: color }]} />
      </View>
    );
  }

  if (kind === 'pacientes') {
    return (
      <View accessibilityElementsHidden style={styles.frame}>
        <View style={[styles.head, { backgroundColor: color }]} />
        <View style={[styles.shoulders, { borderColor: color }]} />
      </View>
    );
  }

  if (kind === 'registro') {
    return (
      <View accessibilityElementsHidden style={styles.frame}>
        <View style={[styles.line, { backgroundColor: color }]} />
        <View style={[styles.line, styles.short, { backgroundColor: color }]} />
      </View>
    );
  }

  if (kind === 'documentos') {
    return (
      <View accessibilityElementsHidden style={styles.frame}>
        <View style={[styles.page, { borderColor: color }]} />
      </View>
    );
  }

  return (
    <View accessibilityElementsHidden style={styles.frame}>
      <View style={[styles.ring, { borderColor: color }]} />
      <View style={[styles.core, { backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roof: {
    width: 14,
    height: 3,
    borderRadius: 2,
    marginBottom: 2,
  },
  house: {
    width: 14,
    height: 10,
    borderWidth: 2,
    borderRadius: 2,
  },
  ring: {
    width: 16,
    height: 16,
    borderWidth: 2,
    borderRadius: 8,
  },
  core: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  head: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 2,
  },
  shoulders: {
    width: 14,
    height: 6,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
  },
  line: {
    width: 14,
    height: 2,
    borderRadius: 2,
    marginBottom: 3,
  },
  short: {
    width: 9,
  },
  page: {
    width: 12,
    height: 15,
    borderWidth: 2,
    borderRadius: 2,
  },
});
