declare const require: (id: string) => {
  readFileSync?: (file: string, encoding: 'utf8') => string;
  join?: (...parts: string[]) => string;
};

const fs = require('node:fs');
const path = require('node:path');
const readFileSync = fs.readFileSync;
const join = path.join;

if (!readFileSync || !join) {
  throw new Error('leitura de arquivo indisponivel');
}

import {
  hasFormError,
  validateAnamnesisForm,
  validateEvolutionForm,
} from '@/features/records/validation';

const migration = readFileSync(
  join(process.cwd(), 'supabase', 'migrations', '20261223140000_anamnese_evolucao_adendo_rls.sql'),
  'utf8',
);

describe('prontuário fictício', () => {
  test('exige queixa na anamnese e os três campos da evolução', () => {
    expect(
      hasFormError(
        validateAnamnesisForm({
          queixa: 'Al',
          historiaMedica: '',
          condicoesSistemicas: '',
          alergias: '',
          medicamentos: '',
          antecedentes: '',
          habitos: '',
        }),
      ),
    ).toBe(true);
    expect(
      hasFormError(
        validateAnamnesisForm({
          queixa: 'Queixa fictícia de ensaio',
          historiaMedica: '',
          condicoesSistemicas: '',
          alergias: '',
          medicamentos: '',
          antecedentes: '',
          habitos: '',
        }),
      ),
    ).toBe(false);
    expect(
      hasFormError(
        validateEvolutionForm({
          subjetivo: 'Relato fictício',
          objetivo: 'Observação fictícia',
          plano: 'Plano fictício',
        }),
      ),
    ).toBe(false);
  });

  test('a migration isola a clínica, impede alteração e recusa registro real', () => {
    expect(migration).toContain('force row level security');
    expect(migration).toContain('somente registro ficticio nesta etapa');
    expect(migration).toContain('registro clinico nao pode ser alterado');
    expect(migration).toContain('prontuario.gravar');
    expect(migration).toContain('revoke all on public.anamneses from public, anon, authenticated, service_role');
    expect(migration).toContain('grant execute on function public.salvar_anamnese');
  });
});
