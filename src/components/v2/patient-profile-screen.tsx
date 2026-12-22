import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { DemoNotice } from '@/components/ui/demo-notice';
import { AtelierText } from '@/components/v2/atelier-text';
import { BrandLockup } from '@/components/v2/brand-lockup';
import { InitialsAvatar } from '@/components/v2/initials-avatar';
import { PilotCanvas } from '@/components/v2/pilot-canvas';
import { Radius, Shadow, Space, Touch } from '@/constants/theme';
import { openClinical } from '@/features/demonstracao/navigation';
import { demoProfile } from '@/features/demonstracao/presenters';
import type { DemoScreenId } from '@/features/demonstracao/catalog';
import { getDeviceLayout } from '@/lib/layout';
import { useTheme } from '@/hooks/use-theme';

export function PatientProfileScreen() {
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const tablet = getDeviceLayout(width, height) === 'tablet';
  const model = demoProfile();
  const patient = model.patient;

  return (
    <PilotCanvas>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Voltar"
        onPress={() => openClinical('pacientes')}
        style={({ pressed }) => [styles.back, { opacity: pressed ? 0.7 : 1 }]}>
        <AppIcon name="back" size={20} color={theme.jade} />
        <AtelierText tone="action" color="jade">
          Voltar
        </AtelierText>
      </Pressable>
      {tablet ? null : <BrandLockup compact />}
      <DemoNotice />

      {patient ? (
        <View
          style={[
            styles.identity,
            Shadow.card,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          ]}>
          <InitialsAvatar initials={patient.initials} size={72} />
          <AtelierText accessibilityRole="header" tone="title">
            {patient.name}
          </AtelierText>
          <AtelierText>
            {patient.status} · {patient.focus}
          </AtelierText>
          <AtelierText tone="meta" color="textSecondary">
            {patient.nextVisit}
          </AtelierText>
          <AtelierText>{patient.note}</AtelierText>
        </View>
      ) : null}

      {model.alerts.map((alert) => (
        <View
          key={alert.label}
          accessibilityRole="alert"
          style={[
            styles.alert,
            { backgroundColor: theme.warningSurface, borderColor: theme.warningSurface },
          ]}>
          <AppIcon name="alert" color={theme.warning} />
          <View style={styles.alertCopy}>
            <AtelierText tone="action" color="warning">
              {alert.label}
            </AtelierText>
            <AtelierText tone="meta">{alert.detail}</AtelierText>
          </View>
        </View>
      ))}

      <View style={styles.block}>
        <AtelierText tone="section">Acesso rápido</AtelierText>
        <View style={styles.grid}>
          {model.sections.map((section) => (
            <Pressable
              key={section.id}
              accessibilityRole="button"
              accessibilityLabel={section.label}
              onPress={() => openClinical(section.id as DemoScreenId)}
              style={({ pressed }) => [
                styles.tile,
                Shadow.card,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}>
              <AtelierText tone="action">{section.label}</AtelierText>
              <AppIcon name="chevron" size={18} color={theme.textSecondary} />
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.block}>
        <AtelierText tone="section">Linha do tempo</AtelierText>
        <View
          style={[
            styles.timelineCard,
            Shadow.card,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          ]}>
          {model.timeline.map((entry, index) => (
            <View key={entry.id} style={styles.event}>
              <View style={styles.markerCol}>
                <View style={[styles.marker, { backgroundColor: theme.jade }]} />
                {index < model.timeline.length - 1 ? (
                  <View style={[styles.stem, { backgroundColor: theme.border }]} />
                ) : null}
              </View>
              <View style={styles.eventCopy}>
                <AtelierText tone="meta" color="textSecondary">
                  {entry.when}
                </AtelierText>
                <AtelierText>{entry.text}</AtelierText>
              </View>
            </View>
          ))}
        </View>
      </View>
    </PilotCanvas>
  );
}

const styles = StyleSheet.create({
  back: {
    minHeight: Touch.min,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space[2],
    alignSelf: 'flex-start',
  },
  identity: {
    gap: Space[2],
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Space[5],
  },
  alert: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Space[3],
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Space[4],
  },
  alertCopy: {
    flex: 1,
    minWidth: 0,
    gap: Space[1],
  },
  block: {
    gap: Space[3],
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space[3],
  },
  tile: {
    width: '47%',
    flexGrow: 1,
    minHeight: Touch.row,
    borderWidth: 1,
    borderRadius: Radius.card,
    paddingHorizontal: Space[4],
    paddingVertical: Space[3],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space[2],
  },
  timelineCard: {
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Space[4],
    gap: Space[4],
  },
  event: {
    flexDirection: 'row',
    gap: Space[3],
  },
  markerCol: {
    width: 12,
    alignItems: 'center',
  },
  marker: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  stem: {
    width: 1,
    flex: 1,
    marginTop: 4,
  },
  eventCopy: {
    flex: 1,
    minWidth: 0,
    gap: Space[1],
  },
});
