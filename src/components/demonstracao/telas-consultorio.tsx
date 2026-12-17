import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  DemoAction,
  DemoCard,
  DemoField,
  DemoHero,
  DemoMark,
  DemoMetric,
  DemoNotice,
  DemoScroll,
  DemoSection,
} from '@/components/demonstracao/demo-parts';
import { DashboardView, PatientListView, PatientProfileView } from '@/components/clinical/structural-views';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { DEMO_DESTINATIONS, demoGroups, type DemoScreenId } from '@/features/demonstracao/catalog';
import { openClinical } from '@/features/demonstracao/navigation';
import { demoDashboard, demoPatientListBase, demoProfile } from '@/features/demonstracao/presenters';

export function DemoDashboard() {
  const model = demoDashboard();

  return (
    <DemoScroll>
      <DemoMark />
      <DashboardView
        {...model}
        onOpenPatient={() => openClinical('paciente')}
        onOpenDocument={() => openClinical('termos')}
      />
    </DemoScroll>
  );
}

export function DemoPatients() {
  const base = demoPatientListBase();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<string>('Todos');
  const patients = base.patients.filter((person) => {
    const matchesQuery = person.name.toLocaleLowerCase('pt-BR').includes(query.trim().toLocaleLowerCase('pt-BR'));
    const matchesFilter = filter === 'Todos' || person.focus === filter;
    return matchesQuery && matchesFilter;
  });

  return (
    <DemoScroll>
      <DemoMark />
      <PatientListView
        {...base}
        query={query}
        onQueryChange={setQuery}
        filter={filter}
        onFilterChange={setFilter}
        patients={patients}
        onPatientPress={() => openClinical('paciente')}
        onCreatePatient={() => openClinical('paciente-novo')}
        onBack={() => openClinical('inicio')}
      />
    </DemoScroll>
  );
}

export function DemoPatientForm() {
  const [name, setName] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  function simulate() {
    if (name.trim().length < 3) {
      setDone(false);
      setError('Informe um nome fictício com pelo menos 3 letras.');
      return;
    }
    setError('');
    setDone(true);
  }

  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero kicker="Cadastro" title="Nova ficha visual" detail="O botão apenas valida a tela. O Supabase não recebe este formulário." parent="pacientes" />
      <DemoCard>
        <DemoField label="Nome fictício" value={name} onChangeText={setName} error={error} />
        <DemoField label="Motivo da visita" value={reason} onChangeText={setReason} hint="Campo livre, só nesta sessão de tela." />
        <DemoAction label="Simular cadastro" onPress={simulate} />
        {done ? (
          <DemoNotice>{`${name.trim()} não foi cadastrado. A validação ficou apenas na tela.`}</DemoNotice>
        ) : null}
      </DemoCard>
    </DemoScroll>
  );
}

export function DemoPatientProfile() {
  const model = demoProfile();

  return (
    <DemoScroll>
      <DemoMark />
      <PatientProfileView {...model} onOpenSection={(id) => openClinical(id as DemoScreenId)} onBack={() => openClinical('pacientes')} />
    </DemoScroll>
  );
}

export function DemoSettingsPreview() {
  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero
        kicker="Configurações"
        title="Consultório exemplo"
        detail="Estas preferências não alteram a sessão real nem a clínica autenticada."
      />
      <DemoCard>
        <ThemedText type="smallBold">Aparência</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Claro marfim ou escuro profundo, seguindo o aparelho. O champanhe permanece só como detalhe.
        </ThemedText>
      </DemoCard>
      <DemoCard>
        <ThemedText type="smallBold">Agenda visual</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Intervalo de exemplo: 30 minutos. Nenhum horário é publicado.
        </ThemedText>
      </DemoCard>
      <DemoCard>
        <ThemedText type="smallBold">Sessão real</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Sair da conta continua apenas em Configurações do aplicativo autenticado.
        </ThemedText>
      </DemoCard>
    </DemoScroll>
  );
}

export function DemoProfessionalProfile() {
  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero kicker="Profissional exemplo" title="Profissional Exemplo" detail="CRO demonstrativo EX-0000. Esta identidade não representa um conselho real." />
      <View style={styles.metrics}>
        <DemoMetric value="HOF" label="Harmonização visual" />
        <DemoMetric value="ODONTO" label="Avaliação de arcada" />
      </View>
      <DemoCard>
        <ThemedText type="smallBold">Assinatura visual</ThemedText>
        <ThemedText type="brand">Profissional Exemplo</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          O traço abaixo é decorativo e não assina documento.
        </ThemedText>
      </DemoCard>
    </DemoScroll>
  );
}

export function DemoIndex() {
  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero kicker="Mapa" title="Todo o aplicativo visual" detail="Escolha um módulo. Cada tela é uma composição, não uma promessa vazia." />
      {demoGroups().map((group) => (
        <DemoSection key={group} title={group}>
          {DEMO_DESTINATIONS.filter((item) => item.group === group).map((item) => (
            <Pressable key={item.id} accessibilityRole="button" onPress={() => openClinical(item.id)}>
              <DemoCard>
                <ThemedText type="smallBold">{item.title}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {item.summary}
                </ThemedText>
              </DemoCard>
            </Pressable>
          ))}
        </DemoSection>
      ))}
    </DemoScroll>
  );
}

const styles = StyleSheet.create({
  metrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  split: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  personRow: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.two,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.three,
    alignItems: 'center',
  },
  flex: {
    flex: 1,
    gap: Spacing.one,
  },
  initials: {
    width: 48,
    height: 48,
    borderWidth: 1,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsLarge: {
    width: 72,
    height: 72,
  },
  timeline: {
    flexDirection: 'row',
    gap: Spacing.three,
    alignItems: 'flex-start',
  },
  dot: {
    width: 10,
    height: 10,
    marginTop: 6,
    borderRadius: Radius.pill,
  },
});

export function isKnownDemoTarget(id: string): id is DemoScreenId {
  return DEMO_DESTINATIONS.some((item) => item.id === id);
}
