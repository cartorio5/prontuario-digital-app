import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { AtelierText } from '@/components/v2/atelier-text';
import { BrandLockup } from '@/components/v2/brand-lockup';
import { InitialsAvatar } from '@/components/v2/initials-avatar';
import { PilotCanvas } from '@/components/v2/pilot-canvas';
import { Radius, Shadow, Space, Touch } from '@/constants/theme';
import { roleLabel, type AccessState } from '@/features/auth/access';
import { VISUAL_DEMO_LABEL } from '@/features/demonstracao/catalog';
import { openClinical } from '@/features/demonstracao/navigation';
import { demoDashboard } from '@/features/demonstracao/presenters';
import { getDeviceLayout } from '@/lib/layout';
import { useTheme } from '@/hooks/use-theme';

interface HomeScreenProps {
  access: Extract<AccessState, { kind: 'authorized' }>;
}

function visitTime(nextVisit: string): string {
  const parts = nextVisit.split(' · ');
  return parts[1] ?? parts[0] ?? nextVisit;
}

export function HomeScreen({ access }: HomeScreenProps) {
  const theme = useTheme();
  const model = demoDashboard();
  const { width, height } = useWindowDimensions();
  const tablet = getDeviceLayout(width, height) === 'tablet';
  const next = model.nextPatient;
  const professionalInitials = access.displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <PilotCanvas>
      {tablet ? (
        <View style={styles.top}>
          <View style={styles.brand} />
          <InitialsAvatar initials={professionalInitials || 'PD'} size={40} tone="quiet" />
        </View>
      ) : (
        <View style={styles.top}>
          <View style={styles.brand}>
            <BrandLockup compact />
          </View>
          <InitialsAvatar initials={professionalInitials || 'PD'} size={40} tone="quiet" />
        </View>
      )}

      <View style={styles.intro}>
        <AtelierText accessibilityRole="header" tone="title">
          {access.displayName}
        </AtelierText>
        <AtelierText tone="meta" color="textSecondary">
          {access.clinicName} · {roleLabel(access.role)}
        </AtelierText>
        {access.authorizedClinicCount > 1 ? (
          <AtelierText tone="meta" color="textSecondary">
            Esta sessão permanece na clínica atual. A troca de clínica ainda não está disponível.
          </AtelierText>
        ) : null}
        <AtelierText tone="section">{model.greeting}</AtelierText>
        <AtelierText tone="meta" color="textSecondary">{model.summary}</AtelierText>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ver mapa dos módulos"
        onPress={() => openClinical('mapa')}
        style={({ pressed }) => [
          styles.notice,
          { backgroundColor: theme.warningSurface, opacity: pressed ? 0.86 : 1 },
        ]}>
        <AppIcon name="alert" color={theme.warning} />
        <View style={styles.noticeCopy}>
          <AtelierText tone="action" color="warning">
            Modo demonstração
          </AtelierText>
          <AtelierText tone="meta" color="textSecondary">
            {VISUAL_DEMO_LABEL}. Dados fictícios, sem gravação e sem validade jurídica.
          </AtelierText>
        </View>
        <AppIcon name="chevron" color={theme.warning} />
      </Pressable>

      <View style={[styles.pair, tablet ? styles.pairRow : null]}>
        {next ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Abrir ficha"
            onPress={() => openClinical('pacientes')}
            style={({ pressed }) => [
              styles.hero,
              tablet ? styles.pairItem : null,
              Shadow.card,
              { backgroundColor: theme.accent, opacity: pressed ? 0.92 : 1 },
            ]}>
            <View style={styles.heroTop}>
              <AppIcon name="calendar" color={theme.onAccent} />
              <AtelierText tone="meta" style={{ color: theme.onAccent }}>
                Próxima atenção
              </AtelierText>
            </View>
            <AtelierText tone="title" style={{ color: theme.onAccent }}>
              {next.name}
            </AtelierText>
            <AtelierText tone="meta" style={{ color: theme.onAccent }}>
              {next.focus} · {next.status}
            </AtelierText>
            <View style={styles.heroMeta}>
              <AppIcon name="clock" size={18} color={theme.onAccent} />
              <AtelierText tone="action" style={{ color: theme.onAccent }}>
                {visitTime(next.nextVisit)}
              </AtelierText>
            </View>
            <AtelierText tone="meta" style={{ color: theme.onAccent }}>
              {next.note}
            </AtelierText>
            <AtelierText tone="action" style={{ color: theme.onAccent }}>
              Abrir ficha
            </AtelierText>
          </Pressable>
        ) : null}

        {model.pendingDocument ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Abrir termos"
            onPress={() => openClinical('termos')}
            style={({ pressed }) => [
              styles.document,
              tablet ? styles.pairItem : null,
              {
                backgroundColor: theme.backgroundElement,
                borderColor: theme.border,
                opacity: pressed ? 0.82 : 1,
              },
            ]}>
            <View style={styles.rowCopy}>
              <AtelierText tone="meta" color="jade">
                Documento
              </AtelierText>
              <AtelierText tone="action">{model.pendingDocument.title}</AtelierText>
              <AtelierText tone="meta" color="textSecondary">
                {model.pendingDocument.detail}
              </AtelierText>
            </View>
            <AtelierText tone="action" color="jade">
              Abrir termos
            </AtelierText>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.sectionHead}>
        <AtelierText tone="section">Agenda</AtelierText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Abrir lista de pacientes"
          onPress={() => openClinical('pacientes')}
          style={styles.agendaLink}>
          <AtelierText tone="action" color="jade">
            Ver agenda
          </AtelierText>
        </Pressable>
      </View>
      <View
        style={[
          styles.group,
          Shadow.card,
          { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        ]}>
        {model.agenda.map((person, index) => (
          <Pressable
            key={person.id}
            accessibilityRole="button"
            accessibilityLabel={person.name}
            onPress={() => openClinical('pacientes')}
            style={({ pressed }) => [
              styles.row,
              {
                borderBottomColor: theme.border,
                borderBottomWidth: index === model.agenda.length - 1 ? 0 : 1,
                opacity: pressed ? 0.78 : 1,
              },
            ]}>
            <InitialsAvatar initials={person.initials} size={40} tone="quiet" />
            <View style={styles.rowCopy}>
              <AtelierText tone="action">{person.name}</AtelierText>
              <AtelierText tone="meta" color="textSecondary">
                {person.focus} · {person.status}
              </AtelierText>
            </View>
            <AtelierText tone="meta" color="textSecondary">
              {visitTime(person.nextVisit)}
            </AtelierText>
            <AppIcon name="chevron" size={18} color={theme.textSecondary} />
          </Pressable>
        ))}
      </View>

      <AtelierText tone="section">Ações rápidas</AtelierText>
      <View style={[styles.actions, tablet ? styles.actionsRow : null]}>
        {[
          ['Novo paciente', 'personAdd', 'paciente-novo'],
          ['Novo registro', 'record', 'prontuario'],
          ['Galeria de imagens', 'camera', 'galeria'],
          ['Documentos e termos', 'document', 'termos'],
        ].map(([label, icon, id]) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={() => openClinical(id)}
            style={({ pressed }) => [
              styles.action,
              Shadow.card,
              {
                backgroundColor: theme.backgroundElement,
                borderColor: theme.border,
                opacity: pressed ? 0.84 : 1,
              },
            ]}>
            <AppIcon name={icon as 'personAdd'} color={theme.jade} />
            <AtelierText tone="meta" style={styles.actionLabel}>
              {label}
            </AtelierText>
          </Pressable>
        ))}
      </View>

      <View style={styles.states}>
        {[
          ['Ver mapa dos módulos', 'mapa'],
          ['Ver carregamento', 'carregamento'],
          ['Ver vazio', 'vazio'],
          ['Ver erro', 'erro'],
        ].map(([label, id]) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={() => openClinical(id)}
            style={({ pressed }) => [styles.stateRow, { opacity: pressed ? 0.7 : 1 }]}>
            <AtelierText tone="action" color="jade">
              {label}
            </AtelierText>
          </Pressable>
        ))}
      </View>
    </PilotCanvas>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space[3],
  },
  brand: {
    flex: 1,
    minWidth: 0,
  },
  intro: {
    gap: Space[1],
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space[3],
    borderRadius: Radius.card,
    padding: Space[4],
  },
  noticeCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  hero: {
    borderRadius: Radius.card,
    padding: Space[4],
    gap: Space[1],
    overflow: 'hidden',
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space[2],
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space[2],
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  agendaLink: {
    minHeight: Touch.min,
    minWidth: Touch.min,
    justifyContent: 'center',
    paddingHorizontal: Space[2],
  },
  group: {
    borderWidth: 1,
    borderRadius: Radius.card,
    overflow: 'hidden',
  },
  row: {
    minHeight: Touch.row,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space[3],
    paddingHorizontal: Space[4],
    paddingVertical: Space[3],
  },
  rowCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  pair: {
    gap: Space[4],
  },
  pairRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  pairItem: {
    flex: 1,
    minWidth: 0,
  },
  document: {
    minHeight: Touch.row,
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Space[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space[3],
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space[3],
  },
  actionsRow: {
    flexWrap: 'nowrap',
  },
  action: {
    width: '47%',
    flexGrow: 1,
    minHeight: 96,
    borderWidth: 1,
    borderRadius: Radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space[2],
    padding: Space[3],
  },
  actionLabel: {
    textAlign: 'center',
  },
  states: {
    gap: Space[1],
  },
  stateRow: {
    minHeight: Touch.min,
    justifyContent: 'center',
  },
});
