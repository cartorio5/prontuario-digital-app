import { render } from '@testing-library/react-native';

declare const require: (id: string) => {
  readFileSync?(file: string, encoding: 'utf8'): string;
  join?(...parts: string[]): string;
};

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
});
