import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AsyncFrameView } from '@/components/clinical/async-frame';
import { ThemedText } from '@/components/themed-text';
import { ClinicIcon } from '@/components/ui/clinic-icon';
import { SearchField } from '@/components/ui/search-field';
import { StatusBadge } from '@/components/ui/status-badge';
import { SurfaceCard } from '@/components/ui/surface-card';
import { Radius, Spacing } from '@/constants/theme';
import type {
  ClinicalRecordViewModel,
  DashboardViewModel,
  PatientListViewModel,
  PatientProfileViewModel,
  PatientSummary,
} from '@/features/clinical/models';
import { useTheme } from '@/hooks/use-theme';

function Back({ onBack }: { onBack?: () => void }) {
  if (!onBack) {
    return null;
  }

  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={onBack}>
      <ThemedText type="smallBold" themeColor="jade">
        Voltar
      </ThemedText>
    </Pressable>
  );
}

function PersonRow({ person, onPress }: { person: PatientSummary; onPress?: () => void }) {
  const theme = useTheme();
  const body = (
    <View style={[styles.row, { borderBottomColor: theme.border }]}>
      <ClinicIcon name="person" />
      <View style={styles.flex}>
        <ThemedText type="smallBold">{person.name}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {person.focus} · {person.nextVisit}
        </ThemedText>
      </View>
      <StatusBadge label={person.status} tone={person.statusTone} />
    </View>
  );

  if (!onPress) {
    return body;
  }

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={person.name} onPress={onPress}>
      {body}
    </Pressable>
  );
}

export function DashboardView(model: DashboardViewModel) {
  const theme = useTheme();

  return (
    <AsyncFrameView frame={model}>
      <View style={[styles.band, { backgroundColor: theme.accent }]}>
        <ClinicIcon name="calendar" />
        <ThemedText type="brand" style={{ color: theme.onAccent }} accessibilityRole="header">
          {model.greeting}
        </ThemedText>
        <ThemedText type="small" style={{ color: theme.onAccent }}>
          {model.summary}
        </ThemedText>
      </View>
      <View style={styles.split}>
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
              <Pressable accessibilityRole="button" onPress={() => model.onOpenPatient?.(model.nextPatient!.id)}>
                <ThemedText type="smallBold" themeColor="jade">
                  Abrir ficha
                </ThemedText>
              </Pressable>
            ) : null}
          </SurfaceCard>
        ) : null}
        {model.pendingDocument ? (
          <SurfaceCard style={styles.flex}>
            <ClinicIcon name="document" />
            <ThemedText type="eyebrow" themeColor="info">
              Documento
            </ThemedText>
            <ThemedText type="subtitle">{model.pendingDocument.title}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {model.pendingDocument.detail}
            </ThemedText>
            {model.onOpenDocument ? (
              <Pressable accessibilityRole="button" onPress={model.onOpenDocument}>
                <ThemedText type="smallBold" themeColor="jade">
                  Abrir termos
                </ThemedText>
              </Pressable>
            ) : null}
          </SurfaceCard>
        ) : null}
      </View>
      <ThemedText type="eyebrow" themeColor="textSecondary">
        Agenda
      </ThemedText>
      {model.agenda.map((person) => (
        <PersonRow key={person.id} person={person} onPress={model.onOpenPatient ? () => model.onOpenPatient?.(person.id) : undefined} />
      ))}
    </AsyncFrameView>
  );
}

export function PatientListView(model: PatientListViewModel) {
  const theme = useTheme();

  return (
    <View style={styles.stack}>
      <Back onBack={model.onBack} />
      <ThemedText type="eyebrow" themeColor="jade">
        Pacientes
      </ThemedText>
      <ThemedText type="brand" accessibilityRole="header">
        {model.title}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {model.detail}
      </ThemedText>
      <AsyncFrameView frame={model}>
        <SearchField
          label={model.searchLabel}
          value={model.query}
          onChangeText={model.onQueryChange}
          placeholder={model.searchHint}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {model.filters.map((item) => {
            const selected = item === model.filter;
            return (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => model.onFilterChange(item)}
                style={[
                  styles.filter,
                  {
                    backgroundColor: selected ? theme.accent : theme.backgroundElement,
                    borderColor: theme.border,
                  },
                ]}>
                <ThemedText type="smallBold" style={{ color: selected ? theme.onAccent : theme.text }}>
                  {item}
                </ThemedText>
              </Pressable>
            );
          })}
        </ScrollView>
        <Pressable accessibilityRole="button" onPress={model.onCreatePatient}>
          <ThemedText type="smallBold" themeColor="jade">
            Abrir cadastro vazio
          </ThemedText>
        </Pressable>
        {model.patients.length === 0 ? (
          <ThemedText>Nenhuma pessoa corresponde a essa busca.</ThemedText>
        ) : (
          model.patients.map((person) => (
            <PersonRow key={person.id} person={person} onPress={() => model.onPatientPress(person.id)} />
          ))
        )}
      </AsyncFrameView>
    </View>
  );
}

export function PatientProfileView(model: PatientProfileViewModel) {
  const theme = useTheme();

  return (
    <View style={styles.stack}>
      <Back onBack={model.onBack} />
      <AsyncFrameView frame={model}>
        {model.patient ? (
          <SurfaceCard>
            <View style={styles.row}>
              <ClinicIcon name="person" />
              <View style={styles.flex}>
                <ThemedText type="eyebrow" themeColor="jade">
                  Perfil
                </ThemedText>
                <ThemedText type="brand" accessibilityRole="header">
                  {model.patient.name}
                </ThemedText>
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
          <SurfaceCard key={alert.label} tone="warning">
            <ClinicIcon name="alert" />
            <ThemedText type="smallBold" themeColor="warning">
              {alert.label}
            </ThemedText>
            <ThemedText type="small">{alert.detail}</ThemedText>
          </SurfaceCard>
        ))}
        <View style={styles.filters}>
          {model.sections.map((section) => (
            <Pressable
              key={section.id}
              accessibilityRole="button"
              onPress={() => model.onOpenSection?.(section.id)}
              style={[styles.filter, { borderColor: theme.border, backgroundColor: theme.backgroundElement }]}>
              <ThemedText type="smallBold">{section.label}</ThemedText>
            </Pressable>
          ))}
        </View>
        <ThemedText type="eyebrow" themeColor="textSecondary">
          Linha do tempo
        </ThemedText>
        {model.timeline.map((entry) => (
          <View key={entry.id} style={[styles.event, { borderLeftColor: theme.jade }]}>
            <ThemedText type="eyebrow" themeColor="textSecondary">
              {entry.when}
            </ThemedText>
            <ThemedText>{entry.text}</ThemedText>
          </View>
        ))}
      </AsyncFrameView>
    </View>
  );
}

export function ClinicalRecordView(model: ClinicalRecordViewModel) {
  const theme = useTheme();

  return (
    <View style={styles.stack}>
      <Back onBack={model.onBack} />
      <ThemedText type="eyebrow" themeColor="jade">
        {model.patientName}
      </ThemedText>
      <ThemedText type="brand" accessibilityRole="header">
        Prontuário
      </ThemedText>
      <AsyncFrameView frame={model}>
        <View style={styles.split}>
          <SurfaceCard style={styles.flex} tone={model.alertLabel ? 'warning' : 'neutral'}>
            {model.alertLabel ? <ClinicIcon name="alert" /> : <ClinicIcon name="record" />}
            {model.alertLabel ? (
              <>
                <ThemedText type="eyebrow" themeColor="warning">
                  {model.alertLabel}
                </ThemedText>
                <ThemedText type="small">{model.alertDetail}</ThemedText>
              </>
            ) : null}
            <ThemedText type="eyebrow" themeColor="jade">
              Queixa
            </ThemedText>
            <ThemedText>{model.complaint}</ThemedText>
          </SurfaceCard>
          <View style={styles.flex}>
            {model.sections.map((section) => (
              <Pressable
                key={section.id}
                accessibilityRole="button"
                onPress={() => model.onOpenSection?.(section.id)}
                style={[styles.indexRow, { borderBottomColor: theme.border }]}>
                <View style={styles.flex}>
                  <ThemedText type="smallBold">{section.label}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {section.detail}
                  </ThemedText>
                </View>
                <ThemedText themeColor="jade">Abrir</ThemedText>
              </Pressable>
            ))}
          </View>
        </View>
      </AsyncFrameView>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: Spacing.three },
  split: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three },
  flex: { flexGrow: 1, flexBasis: 260, gap: Spacing.two },
  band: { alignSelf: 'stretch', gap: Spacing.two, borderRadius: Radius.card, padding: Spacing.four },
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderBottomWidth: 1,
    paddingVertical: Spacing.two,
  },
  filters: { flexDirection: 'row', gap: Spacing.two },
  filter: {
    minHeight: 40,
    borderWidth: 1,
    borderRadius: Radius.control,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  event: { borderLeftWidth: 3, paddingLeft: Spacing.three, gap: Spacing.one },
  indexRow: {
    minHeight: 56,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
});
