import { fireEvent, render } from '@testing-library/react-native';

declare const require: (id: string) => {
  readFileSync?(file: string, encoding: 'utf8'): string;
  join?(...parts: string[]): string;
};

import { SignatureView } from '@/components/clinical/specialized-views';
import { PatientListView } from '@/components/clinical/structural-views';
import { readyFrame, type PatientSummary } from '@/features/clinical/models';

const person: PatientSummary = {
  id: 'local',
  name: 'Pessoa de contrato',
  initials: 'PC',
  focus: 'Avaliação',
  status: 'Novo',
  statusTone: 'neutral',
  nextVisit: 'Sem horário',
  note: 'Modelo de apresentação, sem fixture.',
};

function list(status: 'ready' | 'empty' | 'error' | 'loading') {
  return render(
    <PatientListView
      {...readyFrame}
      status={status}
      title="Lista"
      detail="Contrato"
      searchLabel="Busca"
      searchHint="Nenhum índice clínico é consultado."
      query=""
      onQueryChange={() => undefined}
      filters={['Todos']}
      filter="Todos"
      onFilterChange={() => undefined}
      patients={status === 'ready' ? [person] : []}
      onPatientPress={() => undefined}
      onCreatePatient={() => undefined}
      errorTitle="Falha de leitura"
      errorMessage="A lista não chegou."
      emptyTitle="Lista vazia"
      emptyMessage="Não há pessoas neste contrato."
    />,
  );
}

describe('vistas clínicas', () => {
  test('não importam fixtures', () => {
    const readFileSync = require('node:fs').readFileSync;
    const join = require('node:path').join;
    if (!readFileSync || !join) {
      throw new Error('leitura de arquivo indisponivel');
    }
    const files = [
      'src/components/clinical/structural-views.tsx',
      'src/components/clinical/specialized-views.tsx',
      'src/components/clinical/async-frame.tsx',
      'src/features/clinical/models.ts',
    ];

    for (const file of files) {
      const source = readFileSync(join(process.cwd(), file), 'utf8');
      expect(source.includes('demonstracao/fixtures')).toBe(false);
    }
  });

  test('mostra a pessoa recebida por props', async () => {
    const view = await list('ready');
    expect(view.getByText('Pessoa de contrato')).toBeTruthy();
  });

  test('mostra vazio e erro sem dados fictícios do catálogo', async () => {
    const empty = await list('empty');
    expect(empty.getByText('Lista vazia')).toBeTruthy();

    const error = await list('error');
    expect(error.getByText('Falha de leitura')).toBeTruthy();
  });

  test('limpa, confirma e descarta o traço só nesta tela', async () => {
    const view = await render(
      <SignatureView
        {...readyFrame}
        title="Traço sem validade"
        detail="Desenhe com o dedo ou o mouse. O traço não é armazenado nem enviado."
        disclaimer="Este traço não identifica Pessoa Exemplo e não conclui um termo."
      />,
    );

    expect(view.getByText('Arraste para ver o traço. Ele não é guardado.')).toBeTruthy();
    await fireEvent.press(view.getByRole('button', { name: 'Confirmar nesta tela' }));
    expect(view.getByText('Desenhe um traço antes de confirmar nesta tela.')).toBeTruthy();

    await fireEvent(view.getByLabelText('Área de traço demonstrativo'), 'responderGrant', {
      nativeEvent: { locationX: 24, locationY: 32 },
    });
    expect(view.getByText('Traço local, só nesta tela.')).toBeTruthy();

    await fireEvent.press(view.getByRole('button', { name: 'Confirmar nesta tela' }));
    expect(
      view.getByText('A confirmação ficou apenas nesta tela. O traço não foi guardado nem enviado.'),
    ).toBeTruthy();

    await fireEvent.press(view.getByRole('button', { name: 'Limpar traço' }));
    expect(view.getByText('O traço foi limpo. Nada foi guardado.')).toBeTruthy();
    expect(view.getByText('Arraste para ver o traço. Ele não é guardado.')).toBeTruthy();

    await fireEvent(view.getByLabelText('Área de traço demonstrativo'), 'responderGrant', {
      nativeEvent: { locationX: 40, locationY: 18 },
    });
    await fireEvent.press(view.getByRole('button', { name: 'Descartar traço' }));
    expect(view.getByText('O traço foi descartado. Nada foi enviado.')).toBeTruthy();
    expect(view.queryByText(/validade jurídica confirmada/i)).toBeNull();
  });
});
