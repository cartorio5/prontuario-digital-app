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

import { buildTeeth } from '@/features/charts/catalog';
import { validateFaceNoteForm, validateToothMarkForm } from '@/features/charts/validation';
import { hasFormError } from '@/features/records/validation';

const migration = readFileSync(
  join(process.cwd(), 'supabase', 'migrations', '20261224100000_odontograma_mapa_facial_rls.sql'),
  'utf8',
);

describe('odontograma e mapa facial fictícios', () => {
  test('monta as 32 posições FDI e reflete a marca gravada', () => {
    const teeth = buildTeeth(new Map([['16', 'observado']]));
    expect(teeth).toHaveLength(32);
    expect(teeth.filter((tooth) => tooth.arch === 'upper')).toHaveLength(16);
    expect(teeth.filter((tooth) => tooth.arch === 'lower')).toHaveLength(16);
    expect(teeth.find((tooth) => tooth.id === '16')?.mark).toBe('observed');
    expect(teeth.find((tooth) => tooth.id === '11')?.mark).toBe('neutral');
  });

  test('exige dente FDI, marca conhecida, região conhecida e nota fictícia', () => {
    expect(hasFormError(validateToothMarkForm({ tooth: '99', mark: 'observado' }))).toBe(true);
    expect(hasFormError(validateToothMarkForm({ tooth: '16', mark: 'outra' }))).toBe(true);
    expect(hasFormError(validateToothMarkForm({ tooth: '16', mark: 'restaurado' }))).toBe(false);
    expect(hasFormError(validateFaceNoteForm({ region: 'Orelha', note: 'Nota fictícia' }))).toBe(true);
    expect(hasFormError(validateFaceNoteForm({ region: 'Malar', note: 'Al' }))).toBe(true);
    expect(
      hasFormError(validateFaceNoteForm({ region: 'Malar', note: 'Nota fictícia de ensaio' })),
    ).toBe(false);
  });

  test('a migration isola a clínica, impede alteração e recusa registro real', () => {
    expect(migration).toContain('force row level security');
    expect(migration).toContain('somente registro ficticio nesta etapa');
    expect(migration).toContain('registro visual nao pode ser alterado');
    expect(migration).toContain('prontuario.gravar');
    expect(migration).toContain(
      'revoke all on public.odontograma_marcas from public, anon, authenticated, service_role',
    );
    expect(migration).toContain('grant execute on function public.registrar_marca_odontograma');
    expect(migration).toContain('grant execute on function public.registrar_nota_mapa_facial');
    expect(migration).not.toContain('service_role to authenticated');
  });
});
