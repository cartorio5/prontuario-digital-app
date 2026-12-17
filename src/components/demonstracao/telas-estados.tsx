import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  DemoAction,
  DemoCard,
  DemoChip,
  DemoField,
  DemoHero,
  DemoMark,
  DemoNotice,
  DemoScroll,
} from '@/components/demonstracao/demo-parts';
import { ThemedText } from '@/components/themed-text';
import { DashboardView, PatientListView } from '@/components/clinical/structural-views';
import { Spacing } from '@/constants/theme';
import { demoDashboard, demoPatientListBase, demoPatients } from '@/features/demonstracao/presenters';

export function DemoAccessPreview() {
  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero
        kicker="Acesso"
        title="Entrar no consultório"
        detail="Composição do login. Os campos estão inertes e não autenticam."
      />
      <DemoCard>
        <DemoField label="E-mail" value="" editable={false} hint="Use a tela Entrar para a sessão real." />
        <DemoField label="Senha" value="" editable={false} hint="Nenhuma senha é digitada nesta prévia." />
        <ThemedText type="small" themeColor="textSecondary">
          O botão real de entrar permanece na rota de autenticação, com a sessão e o cofre atuais.
        </ThemedText>
      </DemoCard>
    </DemoScroll>
  );
}

export function DemoLoading() {
  return (
    <DemoScroll>
      <DemoMark />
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
      <PatientListView
        {...base}
        status={filled ? 'ready' : 'empty'}
        emptyTitle="Agenda visual livre"
        emptyMessage="Quando não houver horários, o dia permanece aberto."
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
      <PatientListView
        {...base}
        status={resolved ? 'ready' : 'error'}
        errorTitle="Não foi possível mostrar o exemplo"
        errorMessage="Tente de novo nesta tela. A sessão real e a clínica autenticada continuam intactas."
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
      <DemoHero kicker="Confirmação" title="Arquivar rascunho fictício?" detail="As duas respostas só mudam o texto desta tela." />
      <DemoCard>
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
      </DemoCard>
    </DemoScroll>
  );
}

export function DemoSearch() {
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
      <DemoHero kicker="Busca" title="Encontrar na lista fictícia" detail="Filtros locais para revisar campo, chips e resultado." />
      <DemoField label="Nome" value={query} onChangeText={setQuery} />
      <View style={styles.row}>
        {focuses.map((item) => (
          <DemoChip key={item} label={item} selected={focus === item} onPress={() => setFocus(item)} />
        ))}
      </View>
      {people.map((person) => (
        <DemoCard key={person.id}>
          <ThemedText type="smallBold">{person.name}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {person.focus}
          </ThemedText>
        </DemoCard>
      ))}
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
      <DemoHero kicker="Formulário" title="Validação à vista" detail="Os avisos aparecem no campo. O conteúdo não sai do aparelho." />
      <DemoCard>
        <DemoField label="E-mail de exemplo" value={email} onChangeText={setEmail} error={errors.email} />
        <DemoField label="Observação" value={message} onChangeText={setMessage} error={errors.message} multiline />
        <DemoAction label="Validar formulário" onPress={validate} />
        {done ? <DemoNotice>O formulário passou na validação visual e não foi enviado.</DemoNotice> : null}
      </DemoCard>
    </DemoScroll>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  flex: {
    flexGrow: 1,
    flexBasis: 180,
  },
  loading: {
    gap: Spacing.three,
    paddingVertical: Spacing.four,
  },
  emptyWell: {
    minHeight: 220,
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: Spacing.two,
  },
});
