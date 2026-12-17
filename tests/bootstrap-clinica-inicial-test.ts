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

const original = readFileSync(
  join(process.cwd(), 'supabase', 'migrations', '20261214180000_fundacao_multiclinica_rls.sql'),
  'utf8',
);
const correction = readFileSync(
  join(process.cwd(), 'supabase', 'migrations', '20261216180000_proteger_bootstrap_clinica_inicial.sql'),
  'utf8',
);
const rollback = readFileSync(
  join(process.cwd(), 'supabase', 'rollback', '20261216180000_proteger_bootstrap_clinica_inicial_down.sql'),
  'utf8',
);

describe('protecao do bootstrap da primeira clinica', () => {
  test('preserva a migration original e o projeto autorizado', () => {
    expect(original).toContain('create or replace function private.estabelecer_clinica_inicial');
    expect(original).not.toContain('pg_advisory_xact_lock');
    expect(original).toContain('bxqgbsunyphlfbcmmrki');
    expect(correction).toContain('bxqgbsunyphlfbcmmrki');
    expect(correction).not.toContain('tsgawthdfjhbtqclzirv');
    expect(correction).not.toContain('vmrqjalsrkxgmhxppwqj');
    expect(correction).not.toContain('ownoahusolgobatrqvga');
    expect(correction).toContain('Nao reaplica 20261214180000');
  });

  test('altera somente a funcao administrativa e mantem o execute fechado', () => {
    expect(correction).toContain('private.estabelecer_clinica_inicial');
    expect(correction).not.toMatch(/create table/i);
    expect(correction).not.toMatch(/alter table/i);
    expect(correction).not.toMatch(/create policy/i);
    expect(correction).not.toMatch(/drop function/i);
    expect(correction).not.toMatch(
      /grant execute on function private\.estabelecer_clinica_inicial\(text, text, uuid, text\) to/i,
    );
    expect(correction).toContain(
      'revoke all on function private.estabelecer_clinica_inicial(text, text, uuid, text)',
    );
    expect(correction).toContain('security definer');
    expect(correction).toContain("set search_path = ''");
    expect(correction).toContain('execute do bootstrap ficou aberto');
  });

  test('recusa repeticao, perfil, vinculo, usuario ausente e sessao do aplicativo', () => {
    expect(correction).toContain('pg_catalog.pg_advisory_xact_lock(20261216, 1)');
    expect(correction).toContain("raise exception 'clinica inicial ja existe'");
    expect(correction).toContain("raise exception 'usuario de autenticacao inexistente'");
    expect(correction).toContain("raise exception 'usuario inativo'");
    expect(correction).toContain("raise exception 'usuario ja possui perfil'");
    expect(correction).toContain("raise exception 'usuario ja possui vinculo'");
    expect(correction).toContain(
      "raise exception 'sessao de aplicativo nao pode estabelecer a clinica inicial'",
    );
    expect(correction).not.toContain('update public.usuarios_perfis');
    expect(correction.indexOf('pg_advisory_xact_lock(20261216, 1)')).toBeLessThan(
      correction.indexOf("raise exception 'clinica inicial ja existe'"),
    );
    expect(correction.indexOf("raise exception 'clinica inicial ja existe'")).toBeLessThan(
      correction.indexOf('insert into public.clinicas'),
    );
  });

  test('o rollback restaura o corpo anterior e nao reaplica a fundacao', () => {
    expect(rollback).toContain('update public.usuarios_perfis');
    expect(rollback).toContain('rollback do bootstrap recusado porque ja existe clinica');
    expect(rollback).toContain(
      'revoke all on function private.estabelecer_clinica_inicial(text, text, uuid, text)',
    );
    expect(rollback).not.toContain('pg_advisory_xact_lock');
    expect(rollback).not.toMatch(/drop table/i);
    expect(rollback).toContain('Nao reaplica e nao desfaz 20261214180000');
  });
});
