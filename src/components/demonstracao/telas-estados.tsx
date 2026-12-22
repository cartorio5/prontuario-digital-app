import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  DemoAction,
  DemoField,
  DemoHero,
  DemoMark,
  DemoNotice,
  DemoScroll,
} from '@/components/demonstracao/demo-parts';
import { ThemedText } from '@/components/themed-text';
import { DashboardView, PatientListView } from '@/components/clinical/structural-views';
import { FilterStrip } from '@/components/ui/filter-strip';
import { PersonRow } from '@/components/ui/person-row';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Radius, Shadow, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { openClinical } from '@/features/demonstracao/navigation';
import { demoDashboard, demoPatientListBase, demoPatients } from '@/features/demonstracao/presenters';

export function DemoAccessPreview() {
  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero
        kicker="Acesso"
        title="Entrar no consultório"
        detail="Composição do login. Os campos estão inertes e não autenticam."
        parent="mapa"
      />
      <DemoField label="E-mail" value="" editable={false} hint="Use a tela Entrar para a sessão real." />
      <DemoField label="Senha" value="" editable={false} hint="Nenhuma senha é digitada nesta prévia." />
      <ThemedText type="small" themeColor="textSecondary">
        O botão real de entrar permanece na rota de autenticação, com a sessão e o cofre atuais.
      </ThemedText>
    </DemoScroll>
  );
}

export function DemoLoading() {
  return (
    <DemoScroll>
      <DemoMark />
      <ScreenHeader title="Carregamento" onBack={() => openClinical('mapa')} />
      <DashboardView {...demoDashboard()} status="loading" />
    </DemoScroll>
  );
}

export function DemoEmpty() {
  const [filled, setFilled] = useState(false);
  const base = demoPatientListBase();

  return (
    <DemoScroll>
      <DemoMark />
      <ScreenHeader title="Vazio" onBack={() => openClinical('mapa')} />
      <PatientListView
        {...base}
        status={filled ? 'ready' : 'empty'}
        emptyTitle="Nada para mostrar"
        emptyMessage="A lista ainda não tem registros."
        patients={filled ? base.patients.slice(0, 1) : []}
        query=""
        onQueryChange={() => undefined}
        filter="Todos"
        onFilterChange={() => undefined}
        onPatientPress={() => undefined}
        onCreatePatient={() => undefined}
      />
      <DemoAction label={filled ? 'Voltar ao vazio' : 'Mostrar um horário de exemplo'} onPress={() => setFilled((value) => !value)} />
    </DemoScroll>
  );
}

export function DemoError() {
  const [resolved, setResolved] = useState(false);
  const base = demoPatientListBase();

  return (
    <DemoScroll>
      <DemoMark />
      <ScreenHeader title="Erro" onBack={() => openClinical('mapa')} />
      <PatientListView
        {...base}
        status={resolved ? 'ready' : 'error'}
        errorTitle="Não foi possível mostrar esta ficha"
        errorMessage="A leitura falhou nesta tela."
        onRetry={() => setResolved(true)}
        query=""
        onQueryChange={() => undefined}
        filter="Todos"
        onFilterChange={() => undefined}
        onPatientPress={() => undefined}
        onCreatePatient={() => undefined}
      />
    </DemoScroll>
  );
}

export function DemoConfirmation() {
  const [choice, setChoice] = useState<'pendente' | 'mantido' | 'arquivado'>('pendente');

  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero
        kicker="Confirmação"
        title="Arquivar rascunho fictício?"
        detail="As duas respostas só mudam o texto desta tela."
        parent="mapa"
      />
      <ThemedText>Pessoa Rascunho deixaria de aparecer na lista visual. Nenhum cadastro existe para arquivar.</ThemedText>
      <View style={styles.row}>
        <View style={styles.flex}>
          <DemoAction label="Manter na lista" onPress={() => setChoice('mantido')} />
        </View>
        <View style={styles.flex}>
          <DemoAction label="Arquivar na prévia" onPress={() => setChoice('arquivado')} />
        </View>
      </View>
      {choice === 'mantido' ? <DemoNotice>O rascunho continuou visível. Nada foi arquivado.</DemoNotice> : null}
      {choice === 'arquivado' ? <DemoNotice>O arquivamento foi apenas narrado. A lista fictícia segue disponível.</DemoNotice> : null}
    </DemoScroll>
  );
}

export function DemoSearch() {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [focus, setFocus] = useState('Todos');
  const focuses = ['Todos', 'Harmonização', 'Odontologia', 'Avaliação'];
  const people = demoPatients().filter((person) => {
    const text = person.name.toLocaleLowerCase('pt-BR').includes(query.trim().toLocaleLowerCase('pt-BR'));
    return text && (focus === 'Todos' || person.focus === focus);
  });

  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero
        kicker="Busca"
        title="Encontrar na lista fictícia"
        detail="Filtros locais para revisar campo, chips e resultado."
        parent="mapa"
      />
      <DemoField
        label="Buscar pessoa fictícia"
        value={query}
        onChangeText={setQuery}
        hint="Nenhum índice clínico é consultado."
      />
      <FilterStrip items={focuses} selected={focus} onSelect={setFocus} />
      <View
        style={[
          styles.group,
          Shadow.card,
          { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        ]}>
        {people.map((person, index) => (
          <PersonRow key={person.id} person={person} last={index === people.length - 1} />
        ))}
      </View>
      {people.length === 0 ? <DemoNotice>Nenhum nome fictício ficou neste filtro.</DemoNotice> : null}
    </DemoScroll>
  );
}

export function DemoForm() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ email?: string; message?: string }>({});
  const [done, setDone] = useState(false);

  function validate() {
    const next: { email?: string; message?: string } = {};
    if (!email.includes('@')) {
      next.email = 'Use um e-mail de exemplo, como nome@exemplo.test.';
    }
    if (message.trim().length < 8) {
      next.message = 'Escreva uma observação fictícia com pelo menos 8 letras.';
    }
    setErrors(next);
    setDone(Object.keys(next).length === 0);
  }

  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero
        kicker="Formulário"
        title="Validação à vista"
        detail="Os avisos aparecem no campo. O conteúdo não sai do aparelho."
        parent="mapa"
      />
      <DemoField label="E-mail de exemplo" value={email} onChangeText={setEmail} error={errors.email} />
      <DemoField label="Observação" value={message} onChangeText={setMessage} error={errors.message} multiline />
      <DemoAction label="Validar formulário" onPress={validate} />
      {done ? <DemoNotice>O formulário passou na validação visual e não foi enviado.</DemoNotice> : null}
    </DemoScroll>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space[2],
  },
  flex: {
    flexGrow: 1,
    flexBasis: 180,
  },
  group: {
    borderWidth: 1,
    borderRadius: Radius.card,
    overflow: 'hidden',
  },
});
