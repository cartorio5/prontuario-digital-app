declare const require: (id: string) => {
  readFileSync?(file: string, encoding: 'utf8'): string;
  join?(...parts: string[]): string;
};

const fs = require('node:fs');
const path = require('node:path');
const readFileSync = fs.readFileSync;
const join = path.join;

if (!readFileSync || !join) {
  throw new Error('leitura de arquivo indisponivel');
}

const migration = readFileSync(
  join(process.cwd(), 'supabase', 'migrations', '20261214180000_fundacao_multiclinica_rls.sql'),
  'utf8',
);
const rollback = readFileSync(
  join(process.cwd(), 'supabase', 'rollback', '20261214180000_fundacao_multiclinica_rls_down.sql'),
  'utf8',
);
const clientSource = readFileSync(join(process.cwd(), 'src', 'lib', 'supabase', 'client.ts'), 'utf8');
const verificacao = readFileSync(
  join(process.cwd(), 'supabase', 'tests', 'verificacao_pos_aplicacao_bloco_02_5.sql'),
  'utf8',
);

function count(source: string, pattern: RegExp): number {
  return [...source.matchAll(pattern)].length;
}

describe('migration de fundacao multi-clinica', () => {
  test('declara as cinco tabelas, RLS forcado e o projeto autorizado', () => {
    for (const table of [
      'public.clinicas',
      'public.usuarios_perfis',
      'public.clinica_usuarios',
      'public.papeis_permissoes',
      'public.auditoria_eventos',
    ]) {
      expect(migration).toContain(`create table ${table}`);
      expect(migration).toContain(`alter table ${table} enable row level security`);
      expect(migration).toContain(`alter table ${table} force row level security`);
    }

    expect(count(migration, /enable row level security/g)).toBe(5);
    expect(count(migration, /force row level security/g)).toBe(5);
    expect(migration).toContain('bxqgbsunyphlfbcmmrki');
    expect(migration).not.toContain('tsgawthdfjhbtqclzirv');
    expect(migration).not.toContain('vmrqjalsrkxgmhxppwqj');
    expect(migration).not.toContain('ownoahusolgobatrqvga');
  });

  test('nao abre dado clinico, anonimo nem chave de servidor', () => {
    expect(migration.toLowerCase()).not.toMatch(/pacientes|anamnese|odontograma|procedimentos/);
    expect(migration).not.toContain('sb_secret_');
    expect(migration).not.toContain('sb_publishable_');
    expect(migration).not.toMatch(/grant all/i);
    expect(migration).not.toMatch(/grant insert/i);
    expect(migration).not.toMatch(/grant update on public\.auditoria_eventos/i);
    expect(migration).not.toMatch(/grant delete/i);
    expect(migration).not.toMatch(/create policy[\s\S]{0,120}to anon/);
    expect(migration).not.toMatch(/create policy[\s\S]{0,80}for insert/);
    expect(migration).not.toMatch(/create policy[\s\S]{0,80}for delete/);
  });

  test('revisa definer, search_path, ator e ultimo administrador', () => {
    expect(count(migration, /security definer/g)).toBe(11);
    expect(migration).toContain('security invoker');
    expect(count(migration, /set search_path = ''/g)).toBe(12);
    expect(migration).toContain('for update');
    expect(migration).toContain('o proprio papel nao pode ser alterado');
    expect(migration).toContain('a clinica precisa manter um administrador ativo');
    expect(migration).toContain('ator da auditoria nao pode ser forjado');
    expect(migration).toContain('auto cadastro de perfil proibido');
    expect(migration).toContain('auto vinculo proibido');
    expect(migration).toContain('sessao de aplicativo nao pode estabelecer a clinica inicial');
    expect(migration).toContain('(select auth.uid())');
    expect(migration).not.toMatch(
      /grant execute on function private\.registrar_auditoria\(uuid, text, text, uuid, jsonb\) to/i,
    );
    expect(migration).toContain(
      'revoke all on function private.registrar_auditoria(uuid, text, text, uuid, jsonb)',
    );
    expect(migration).toContain(
      'grant execute on function public.definir_papel(uuid, uuid, text) to authenticated',
    );
  });

  test('o wrapper publico alcanca a funcao privada e o bootstrap fica fechado', () => {
    expect(migration).toContain('grant usage on schema private to authenticated');
    expect(migration).toContain(
      'grant execute on function private.definir_papel(uuid, uuid, text) to authenticated',
    );
    expect(migration).toContain('security invoker');
    expect(migration).toContain('select private.definir_papel(p_clinica_id, p_usuario_id, p_papel)');
    expect(migration).toContain(
      'revoke all on function private.estabelecer_clinica_inicial(text, text, uuid, text)',
    );
    expect(migration).not.toMatch(
      /grant execute on function private\.estabelecer_clinica_inicial\(text, text, uuid, text\) to/i,
    );
    expect(migration).not.toMatch(/grant (insert|update|delete).*clinica_usuarios/i);
    expect(migration).toContain("'service_role'");
    expect(migration).toContain('rolbypassrls');
  });

  test('o rollback remove os mesmos objetos criados', () => {
    const created = [
      'public.definir_papel(uuid, uuid, text)',
      'private.bloquear_auditoria()',
      'private.proteger_vinculo()',
      'private.proteger_perfil()',
      'private.proteger_clinica()',
      'private.estabelecer_clinica_inicial(text, text, uuid, text)',
      'private.definir_papel(uuid, uuid, text)',
      'private.registrar_auditoria(uuid, text, text, uuid, jsonb)',
      'private.eh_admin_da_clinica(uuid)',
      'private.papel_na_clinica(uuid)',
      'private.clinicas_ativas_do_usuario()',
      'private.usuario_esta_ativo()',
      'public.auditoria_eventos',
      'public.papeis_permissoes',
      'public.clinica_usuarios',
      'public.usuarios_perfis',
      'public.clinicas',
      'auditoria_bloquear',
      'vinculos_proteger',
      'perfis_proteger',
      'clinicas_proteger',
      'clinicas_select_vinculo',
      'clinicas_update_admin',
      'perfis_select_proprio_ou_colega',
      'perfis_update_proprio_nome',
      'membros_select_da_clinica',
      'permissoes_select_catalogo',
      'auditoria_select_admin_ou_propria',
    ];

    for (const objectName of created) {
      expect(rollback).toContain(objectName);
    }
    expect(rollback).toContain('drop schema if exists private');
    expect(rollback.lastIndexOf('drop table if exists public.clinicas')).toBeLessThan(
      rollback.indexOf('drop function if exists'),
    );
  });

  test('a verificacao posterior so le o projeto autorizado', () => {
    expect(verificacao).toContain('bxqgbsunyphlfbcmmrki');
    expect(verificacao).toContain('public.clinicas');
    expect(verificacao).toContain('auth.uid()');
    expect(verificacao).not.toMatch(/\b(insert|update|delete|drop|alter|create|grant|revoke|truncate)\b/i);
  });

  test('o cliente nao recebe bypass de RLS', () => {
    expect(clientSource).not.toContain('service_role');
    expect(clientSource).not.toContain('sb_secret_');
    expect(clientSource).toContain('EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
  });
});
