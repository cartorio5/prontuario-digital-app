import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { AsyncFrameView } from '@/components/clinical/async-frame';
import { ThemedText } from '@/components/themed-text';
import { BrandBand } from '@/components/ui/brand-band';
import { ClinicalAlert } from '@/components/ui/clinical-alert';
import { FilterStrip } from '@/components/ui/filter-strip';
import { IndexRow } from '@/components/ui/index-row';
import { PersonRow } from '@/components/ui/person-row';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SearchField } from '@/components/ui/search-field';
import { StatusBadge } from '@/components/ui/status-badge';
import { SurfaceCard } from '@/components/ui/surface-card';
import { TextAction } from '@/components/ui/text-action';
import { Timeline } from '@/components/ui/timeline';
import { Radius, Shadow, Space } from '@/constants/theme';
import type {
  ClinicalRecordViewModel,
  DashboardViewModel,
  PatientListViewModel,
  PatientProfileViewModel,
} from '@/features/clinical/models';
import { getDeviceLayout } from '@/lib/layout';
import { useTheme } from '@/hooks/use-theme';

export function DashboardView(model: DashboardViewModel) {
  const { width, height } = useWindowDimensions();
  const tablet = getDeviceLayout(width, height) === 'tablet';
  const theme = useTheme();

  return (
    <AsyncFrameView frame={model}>
      <BrandBand greeting={model.greeting} summary={model.summary} />
      <View style={[styles.split, tablet ? styles.splitRow : null]}>
        {model.nextPatient ? (
          <SurfaceCard style={styles.flex}>
            <ThemedText type="eyebrow" themeColor="jade">
              Próxima atenção
            </ThemedText>
            <ThemedText type="subtitle">{model.nextPatient.name}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {model.nextPatient.nextVisit} · {model.nextPatient.note}
            </ThemedText>
            {model.onOpenPatient ? (
              <TextAction label="Abrir ficha" onPress={() => model.onOpenPatient?.(model.nextPatient!.id)} />
            ) : null}
          </SurfaceCard>
        ) : null}
        {model.pendingDocument ? (
          <SurfaceCard style={styles.flex}>
            <ThemedText type="eyebrow" themeColor="info">
              Documento
            </ThemedText>
            <ThemedText type="subtitle">{model.pendingDocument.title}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {model.pendingDocument.detail}
            </ThemedText>
            {model.onOpenDocument ? <TextAction label="Abrir termos" onPress={model.onOpenDocument} /> : null}
          </SurfaceCard>
        ) : null}
      </View>
      <ThemedText type="subtitle">Agenda</ThemedText>
      <View
        style={[
          styles.group,
          Shadow.card,
          { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        ]}>
        {model.agenda.map((person, index) => (
          <PersonRow
            key={person.id}
            person={person}
            last={index === model.agenda.length - 1}
            onPress={model.onOpenPatient ? () => model.onOpenPatient?.(person.id) : undefined}
          />
        ))}
      </View>
    </AsyncFrameView>
  );
}

export function PatientListView(model: PatientListViewModel) {
  const theme = useTheme();

  return (
    <View style={styles.stack}>
      <ScreenHeader
        kicker="Pacientes"
        title={model.title}
        detail={model.detail}
        onBack={model.onBack}
      />
      <AsyncFrameView frame={model}>
        <SearchField
          label={model.searchLabel}
          value={model.query}
          onChangeText={model.onQueryChange}
          placeholder={model.searchHint}
        />
        <FilterStrip items={model.filters} selected={model.filter} onSelect={model.onFilterChange} />
        <TextAction label="Abrir cadastro vazio" onPress={model.onCreatePatient} />
        {model.patients.length === 0 ? (
          <ThemedText>Nenhuma pessoa corresponde a essa busca.</ThemedText>
        ) : (
          <View
            style={[
              styles.group,
              Shadow.card,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}>
            {model.patients.map((person, index) => (
              <PersonRow
                key={person.id}
                person={person}
                last={index === model.patients.length - 1}
                onPress={() => model.onPatientPress(person.id)}
              />
            ))}
          </View>
        )}
      </AsyncFrameView>
    </View>
  );
}

export function PatientProfileView(model: PatientProfileViewModel) {
  return (
    <View style={styles.stack}>
      <ScreenHeader kicker="Perfil" title={model.patient?.name ?? 'Ficha'} onBack={model.onBack} />
      <AsyncFrameView frame={model}>
        {model.patient ? (
          <SurfaceCard>
            <View style={styles.identity}>
              <View style={styles.copy}>
                <StatusBadge label={model.patient.status} tone={model.patient.statusTone} />
                <ThemedText type="small" themeColor="textSecondary">
                  {model.patient.nextVisit} · {model.patient.focus}
                </ThemedText>
                <ThemedText>{model.patient.note}</ThemedText>
              </View>
            </View>
          </SurfaceCard>
        ) : null}
        {model.alerts.map((alert) => (
          <ClinicalAlert key={alert.label} label={alert.label} detail={alert.detail} />
        ))}
        {model.sections.map((section) => (
          <IndexRow
            key={section.id}
            label={section.label}
            onPress={model.onOpenSection ? () => model.onOpenSection?.(section.id) : undefined}
          />
        ))}
        <ThemedText type="eyebrow" themeColor="textSecondary">
          Linha do tempo
        </ThemedText>
        <Timeline entries={model.timeline} />
      </AsyncFrameView>
    </View>
  );
}

export function ClinicalRecordView(model: ClinicalRecordViewModel) {
  const { width, height } = useWindowDimensions();
  const tablet = getDeviceLayout(width, height) === 'tablet';
  const theme = useTheme();

  return (
    <View style={styles.stack}>
      <ScreenHeader kicker={model.patientName} title="Prontuário" onBack={model.onBack} />
      <AsyncFrameView frame={model}>
        <View style={[styles.split, tablet ? styles.splitRow : null]}>
          <View style={[styles.flex, styles.stack]}>
            {model.alertLabel ? (
              <ClinicalAlert label={model.alertLabel} detail={model.alertDetail ?? ''} />
            ) : null}
            <SurfaceCard>
              <View style={[styles.complaint, { borderLeftColor: theme.jade }]}>
                <ThemedText type="eyebrow" themeColor="jade">
                  Queixa
                </ThemedText>
                <ThemedText>{model.complaint}</ThemedText>
              </View>
            </SurfaceCard>
          </View>
          <View style={styles.flex}>
            {model.sections.map((section) => (
              <IndexRow
                key={section.id}
                label={section.label}
                detail={section.detail}
                onPress={model.onOpenSection ? () => model.onOpenSection?.(section.id) : undefined}
              />
            ))}
          </View>
        </View>
      </AsyncFrameView>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: Space[4] },
  split: { gap: Space[4] },
  splitRow: { flexDirection: 'row', alignItems: 'flex-start' },
  flex: { flex: 1, minWidth: 0, gap: Space[3] },
  identity: { width: '100%', gap: Space[2] },
  copy: { gap: Space[2] },
  complaint: {
    borderLeftWidth: 3,
    paddingLeft: Space[3],
    gap: Space[1],
  },
  group: {
    borderWidth: 1,
    borderRadius: Radius.card,
    overflow: 'hidden',
  },
});
