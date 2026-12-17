import { usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColorScheme } from '@/hooks/use-color-scheme';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { PRIMARY_NAV, type DemoScreenId } from '@/features/demonstracao/catalog';
import { closeDemo, openDemo, openDemoMap } from '@/features/demonstracao/navigation';
import { useTheme } from '@/hooks/use-theme';
import { getDeviceLayout } from '@/lib/layout';

const PHONE_TABS: { id: DemoScreenId | 'mapa'; label: string; match: string[] }[] = [
  { id: 'inicio', label: 'Painel', match: ['/demonstracao'] },
  { id: 'pacientes', label: 'Pacientes', match: ['/pacientes', '/paciente'] },
  { id: 'prontuario', label: 'Registro', match: ['/prontuario', '/anamnese', '/historico', '/evolucao', '/procedimentos', '/materiais', '/odontograma', '/mapa-facial'] },
  { id: 'termos', label: 'Documentos', match: ['/termos', '/termo', '/galeria', '/antes-depois', '/consentimento', '/assinatura', '/pdf', '/auditoria'] },
];

export function DemoShell({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const wide = getDeviceLayout(width, height) === 'tablet' || width >= 1100;
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.fill, { backgroundColor: theme.background }]}>
      <View style={[styles.body, wide ? styles.bodyWide : null]}>
        {wide ? <Sidebar /> : null}
        <View style={styles.fill}>{children}</View>
      </View>
      {wide ? null : <PhoneBar paddingBottom={Math.max(insets.bottom, Spacing.two)} />}
    </View>
  );
}

function Sidebar() {
  const theme = useTheme();
  const scheme = useColorScheme();
  const pathname = usePathname();

  return (
    <View style={[styles.sidebar, { backgroundColor: theme.backgroundElement, borderRightColor: theme.border }]}>
      <View style={styles.brand}>
        <ThemedText key={scheme ?? 'light'} type="brand" style={{ color: theme.text }}>
          Prontuário
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Demonstração visual
        </ThemedText>
      </View>
      <ScrollView contentContainerStyle={styles.sidebarContent}>
        {PRIMARY_NAV.map((group) => (
          <View key={group.group} style={styles.group}>
            <ThemedText type="eyebrow" themeColor="textSecondary">
              {group.group}
            </ThemedText>
            {group.items.map((item) => {
              const active = isActive(pathname, item.id);
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => openDemo(item.id)}
                  style={[styles.link, { backgroundColor: active ? theme.sage : 'transparent' }]}>
                  <View style={[styles.mark, { backgroundColor: active ? theme.accent : theme.border }]} />
                  <ThemedText type="smallBold" themeColor={active ? 'accent' : 'text'}>
                    {item.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        ))}
      </ScrollView>
      <Pressable accessibilityRole="button" accessibilityLabel="Fechar demonstração" onPress={closeDemo} style={styles.close}>
        <ThemedText type="smallBold" themeColor="jade">
          Fechar demonstração
        </ThemedText>
      </Pressable>
    </View>
  );
}

function PhoneBar({ paddingBottom }: { paddingBottom: number }) {
  const theme = useTheme();
  const pathname = usePathname();

  return (
    <View style={[styles.bar, { backgroundColor: theme.backgroundElement, borderTopColor: theme.border, paddingBottom }]}>
      {PHONE_TABS.map((tab) => {
        const selected = tab.match.some((piece) => (piece === '/demonstracao' ? pathname === '/demonstracao' : pathname.includes(piece)));
        return (
          <Pressable
            key={tab.label}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => openDemo(tab.id as DemoScreenId)}
            style={styles.tab}>
            <View style={[styles.indicator, { backgroundColor: selected ? theme.accent : 'transparent' }]} />
            <ThemedText type="smallBold" themeColor={selected ? 'accent' : 'textSecondary'}>
              {tab.label}
            </ThemedText>
          </Pressable>
        );
      })}
      <Pressable accessibilityRole="button" accessibilityLabel="Mais módulos" onPress={openDemoMap} style={styles.tab}>
        <ThemedText type="smallBold" themeColor="jade">
          Mais
        </ThemedText>
      </Pressable>
    </View>
  );
}

function isActive(pathname: string, id: DemoScreenId): boolean {
  if (id === 'inicio') {
    return pathname === '/demonstracao';
  }
  if (id === 'pacientes') {
    return pathname.includes('/paciente');
  }
  if (id === 'prontuario') {
    return ['/prontuario', '/anamnese', '/historico', '/evolucao', '/procedimentos', '/materiais'].some((piece) => pathname.endsWith(piece));
  }
  if (id === 'termos') {
    return ['/termos', '/termo-editor', '/consentimento', '/assinatura', '/assinatura-remota', '/pdf', '/auditoria'].some((piece) => pathname.endsWith(piece));
  }
  return pathname.endsWith(`/${id}`);
}

const styles = StyleSheet.create({
  fill: { flex: 1, minWidth: 0 },
  body: { flex: 1 },
  bodyWide: { flexDirection: 'row' },
  sidebar: { width: 248, borderRightWidth: 1 },
  brand: { padding: Spacing.four, gap: Spacing.one },
  sidebarContent: { paddingHorizontal: Spacing.three, paddingBottom: Spacing.four, gap: Spacing.three },
  group: { gap: Spacing.one },
  link: {
    minHeight: 40,
    borderRadius: Radius.control,
    paddingHorizontal: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  mark: { width: 3, height: 16, borderRadius: Radius.indicator },
  close: { minHeight: 48, justifyContent: 'center', paddingHorizontal: Spacing.four },
  bar: { borderTopWidth: 1, flexDirection: 'row', paddingTop: Spacing.two },
  tab: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: Spacing.one },
  indicator: { width: 16, height: 3, borderRadius: Radius.pill },
});
