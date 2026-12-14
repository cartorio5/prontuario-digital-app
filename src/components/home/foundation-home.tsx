import { ScrollView, StyleSheet, View } from 'react-native';

import { ErrorState } from '@/components/ui/error-state';
import { LoadingState } from '@/components/ui/loading-state';
import { StatusBanner } from '@/components/ui/status-banner';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import {
  formatPlatformLabel,
  selectFoundationItems,
} from '@/features/foundation/foundation-status';
import { getHomeContentMaxWidth, getHomeLayout } from '@/lib/layout';
import type { FoundationItem, FoundationViewState } from '@/types/foundation';
import { useTheme } from '@/hooks/use-theme';

interface FoundationHomeProps {
  width: number;
  state: FoundationViewState;
  onRetry: () => void;
}

export function FoundationHome({ width, state, onRetry }: FoundationHomeProps) {
  const theme = useTheme();
  const layout = getHomeLayout(width);
  const isTablet = layout === 'tablet';
  const contentMaxWidth = getHomeContentMaxWidth(layout);

  return (
    <ThemedView style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            maxWidth: contentMaxWidth,
            paddingHorizontal: isTablet ? Spacing.five : Spacing.three,
            paddingVertical: isTablet ? Spacing.five : Spacing.four,
          },
        ]}>
        <View style={[styles.columns, { flexDirection: isTablet ? 'row' : 'column' }]}>
          <View style={[styles.column, isTablet ? styles.columnTablet : null]}>
            <View style={[styles.accent, { backgroundColor: theme.accent }]} />
            <ThemedText type="smallBold" themeColor="accent">
              Fase 1 · Fundação local
            </ThemedText>
            <ThemedText accessibilityRole="header" style={styles.title}>
              Prontuário Digital
            </ThemedText>
            <ThemedText themeColor="textSecondary">
              Odontologia e harmonização orofacial. Identidade visual provisória para celular e
              tablet.
            </ThemedText>
          </View>

          <View style={[styles.column, isTablet ? styles.columnTablet : null]}>
            {state.status === 'loading' ? <LoadingState /> : null}
            {state.status === 'error' ? (
              <ErrorState message={state.message} onRetry={onRetry} />
            ) : null}
            {state.status === 'ready' ? <ReadyDetails state={state} /> : null}
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

function ReadyDetails({ state }: { state: Extract<FoundationViewState, { status: 'ready' }> }) {
  const theme = useTheme();
  const implemented = selectFoundationItems(state.snapshot, 'implementado');
  const planned = selectFoundationItems(state.snapshot, 'planejado');
  const { appVersion, platform } = state.snapshot.environment;

  return (
    <View style={styles.details}>
      <StatusBanner message={state.snapshot.notice} />
      <ThemedView
        type="backgroundElement"
        style={[styles.meta, { borderColor: theme.border }]}>
        <ThemedText type="small">
          Versão {appVersion} · Plataforma {formatPlatformLabel(platform)}
        </ThemedText>
      </ThemedView>
      <ItemGroup title="Implementado neste bloco" items={implemented} />
      <ItemGroup title="Ainda planejado" items={planned} />
    </View>
  );
}

function ItemGroup({ title, items }: { title: string; items: FoundationItem[] }) {
  const theme = useTheme();

  return (
    <View style={styles.group}>
      <ThemedText type="smallBold">{title}</ThemedText>
      {items.map((item) => (
        <ThemedView
          key={item.id}
          type="backgroundElement"
          style={[styles.item, { borderColor: theme.border }]}>
          <ThemedText type="smallBold">{item.title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {item.detail}
          </ThemedText>
        </ThemedView>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    width: '100%',
    alignSelf: 'center',
    flexGrow: 1,
  },
  columns: {
    gap: Spacing.four,
  },
  column: {
    gap: Spacing.three,
  },
  columnTablet: {
    flex: 1,
  },
  accent: {
    width: 48,
    height: 4,
    borderRadius: 999,
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '600',
  },
  details: {
    gap: Spacing.three,
  },
  meta: {
    borderWidth: 1,
    borderRadius: Spacing.three,
    padding: Spacing.three,
  },
  group: {
    gap: Spacing.two,
  },
  item: {
    borderWidth: 1,
    borderRadius: Spacing.two,
    padding: Spacing.three,
    gap: Spacing.one,
  },
});
