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

import { hasFormError } from '@/features/records/validation';
import { validateLotForm, validateProcedureForm } from '@/features/inventory/validation';

const migration = readFileSync(
  join(process.cwd(), 'supabase', 'migrations', '20261223160000_procedimentos_produtos_lotes_rls.sql'),
  'utf8',
);

describe('procedimentos, produtos e lotes fictícios', () => {
  test('exige produto, código, validade, quantidade e procedimento', () => {
    expect(
      hasFormError(
        validateLotForm({
          productName: 'Al',
          code: '1',
          expiresOn: '23/12/2026',
          quantity: '0',
        }),
      ),
    ).toBe(true);
    expect(
      hasFormError(
        validateLotForm({
          productName: 'Produto Ficticio Ensaio',
          code: 'LOTE-FIC-01',
          expiresOn: '2027-12-23',
          quantity: '2',
        }),
      ),
    ).toBe(false);
    expect(
      hasFormError(
        validateProcedureForm({
          name: 'Procedimento Ficticio Ensaio',
          lotId: '',
          quantity: '',
        }),
      ),
    ).toBe(false);
    expect(
      hasFormError(
        validateProcedureForm({
          name: 'Procedimento Ficticio Ensaio',
          lotId: 'lote-1',
          quantity: '',
        }),
      ),
    ).toBe(true);
  });

  test('a migration isola a clínica, impede alteração e recusa registro real', () => {
    expect(migration).toContain('force row level security');
    expect(migration).toContain('somente registro ficticio nesta etapa');
    expect(migration).toContain('material nao pode ser alterado');
    expect(migration).toContain('procedimento nao pode ser alterado');
    expect(migration).toContain('materiais.gravar');
    expect(migration).toContain('prontuario.gravar');
    expect(migration).toContain('revoke all on public.produtos from public, anon, authenticated, service_role');
    expect(migration).toContain('grant execute on function public.cadastrar_lote');
    expect(migration).toContain('grant execute on function public.registrar_procedimento');
  });
});
