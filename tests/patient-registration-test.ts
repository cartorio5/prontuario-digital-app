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

import { letterCount, validatePatientForm } from '@/features/patients/validation';

const migration = readFileSync(
  join(process.cwd(), 'supabase', 'migrations', '20261223120000_pacientes_responsaveis_rls.sql'),
  'utf8',
);

describe('cadastro de paciente fictício', () => {
  test('exige nome do paciente, do responsável e o vínculo', () => {
    expect(letterCount('Ana')).toBe(3);
    expect(validatePatientForm({ patientName: 'Al', guardianName: 'Bi', link: '' })).toEqual({
      patientName: 'Informe um nome fictício com pelo menos 3 letras.',
      guardianName: 'Informe o nome fictício do responsável com pelo menos 3 letras.',
      link: 'Escolha o vínculo do responsável.',
    });
    expect(
      validatePatientForm({
        patientName: 'Paciente Fictício',
        guardianName: 'Responsável Fictício',
        link: 'mãe',
      }),
    ).toEqual({});
  });

  test('a migration isola a clínica, força RLS e recusa cadastro real', () => {
    expect(migration).toContain('force row level security');
    expect(migration).toContain('somente registro ficticio nesta etapa');
    expect(migration).toContain('pacientes.cadastrar');
    expect(migration).toContain('revoke all on public.pacientes from public, anon, authenticated, service_role');
    expect(migration).toContain('grant execute on function public.cadastrar_paciente');
    expect(migration).not.toContain('service_role to authenticated');
  });
});
