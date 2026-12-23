import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  DemoAction,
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
import { DocumentSheet } from '@/components/ui/document-sheet';
import { GroupedList, GroupedRow } from '@/components/ui/grouped-list';
import { IndexRow } from '@/components/ui/index-row';
import { TextAction } from '@/components/ui/text-action';
import { Space } from '@/constants/theme';
import { DEMO_DESTINATIONS, demoGroups, type DemoScreenId } from '@/features/demonstracao/catalog';
import { openClinical } from '@/features/demonstracao/navigation';
import { demoDashboard, demoPatientListBase, demoProfile } from '@/features/demonstracao/presenters';
import { useTheme } from '@/hooks/use-theme';

export function DemoDashboard() {
  const model = demoDashboard();

  return (
    <DemoScroll>
      <DemoMark />
      <DashboardView
        {...model}
        onOpenPatient={() => openClinical('pacientes')}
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
        onPatientPress={() => openClinical('pacientes')}
        onCreatePatient={() => openClinical('paciente-novo')}
        onBack={() => openClinical('inicio')}
      />
      <TextAction label="Ver carregamento" onPress={() => openClinical('carregamento')} />
      <TextAction label="Ver vazio" onPress={() => openClinical('vazio')} />
      <TextAction label="Ver erro" onPress={() => openClinical('erro')} />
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
      <DemoHero
        kicker="Cadastro"
        title="Nova ficha visual"
        detail="O botão apenas valida a tela. O Supabase não recebe este formulário."
        parent="pacientes"
      />
      <DemoField label="Nome fictício" value={name} onChangeText={setName} error={error} />
      <DemoField
        label="Motivo da visita"
        value={reason}
        onChangeText={setReason}
        hint="Campo livre, só nesta sessão de tela."
      />
      <DemoAction label="Simular cadastro" onPress={simulate} />
      {done ? <DemoNotice>{`${name.trim()} não foi cadastrado. A validação ficou apenas na tela.`}</DemoNotice> : null}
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
      <GroupedList title="Aparência">
        <GroupedRow
          label="Tema"
          detail="O aplicativo acompanha o modo claro ou escuro do aparelho."
          last
        />
      </GroupedList>
      <GroupedList title="Agenda visual">
        <GroupedRow label="Intervalo" detail="Intervalo de exemplo: 30 minutos. Nenhum horário é publicado." last />
      </GroupedList>
      <GroupedList title="Sessão real">
        <GroupedRow
          label="Saída"
          detail="Sair da conta continua apenas em Configurações do aplicativo autenticado."
          last
        />
      </GroupedList>
    </DemoScroll>
  );
}

export function DemoProfessionalProfile() {
  const theme = useTheme();

  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero
        kicker="Profissional exemplo"
        title="Profissional Exemplo"
        detail="CRO demonstrativo EX-0000. Esta identidade não representa um conselho real."
        parent="configuracoes"
      />
      <View style={styles.metrics}>
        <DemoMetric value="HOF" label="Harmonização visual" />
        <DemoMetric value="ODONTO" label="Avaliação de arcada" />
      </View>
      <DocumentSheet>
        <ThemedText type="smallBold">Assinatura visual</ThemedText>
        <ThemedText type="title">Profissional Exemplo</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          O traço abaixo é decorativo e não assina documento.
        </ThemedText>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.signatureStroke, { backgroundColor: theme.accent }]}
        />
      </DocumentSheet>
    </DemoScroll>
  );
}

export function DemoIndex() {
  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero
        kicker="Mapa"
        title="Todo o aplicativo visual"
        detail="Escolha um módulo. Cada tela é uma composição, não uma promessa vazia."
        parent="inicio"
      />
      {demoGroups().map((group) => (
        <DemoSection key={group} title={group}>
          {DEMO_DESTINATIONS.filter((item) => item.group === group).map((item) => (
            <IndexRow
              key={item.id}
              label={item.title}
              detail={item.summary}
              onPress={() => openClinical(item.id)}
            />
          ))}
        </DemoSection>
      ))}
      <DemoSection title="Preferências da demonstração">
        <GroupedList>
          <GroupedRow
            label="Aparência"
            detail="O aplicativo acompanha o modo claro ou escuro do aparelho."
          />
          <GroupedRow label="Agenda visual" detail="Intervalo de exemplo: 30 minutos. Nenhum horário é publicado." />
          <GroupedRow
            label="Sessão real"
            detail="Sair da conta continua apenas em Configurações do aplicativo autenticado."
            last
          />
        </GroupedList>
      </DemoSection>
    </DemoScroll>
  );
}

const styles = StyleSheet.create({
  metrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space[4],
  },
  signatureStroke: {
    width: 168,
    height: 2,
    borderRadius: 999,
    marginTop: Space[2],
  },
});

export function isKnownDemoTarget(id: string): id is DemoScreenId {
  return DEMO_DESTINATIONS.some((item) => item.id === id);
}
