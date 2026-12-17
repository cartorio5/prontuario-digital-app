import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';

const container = 'prontuario-bootstrap-0273';
const userA = '11111111-1111-4111-8111-111111111111';
const userB = '22222222-2222-4222-8222-222222222222';
const userMissing = '33333333-3333-4333-8333-333333333333';
const userProfile = '44444444-4444-4444-8444-444444444444';
const userInactive = '55555555-5555-4555-8555-555555555555';
const userLink = '66666666-6666-4666-8666-666666666666';

const root = new URL('..', import.meta.url);
const originalSql = readFileSync(new URL('supabase/migrations/20261214180000_fundacao_multiclinica_rls.sql', root), 'utf8');
const correctionSql = readFileSync(new URL('supabase/migrations/20261216180000_proteger_bootstrap_clinica_inicial.sql', root), 'utf8');

const results = [];

function record(name, ok, detail = '') {
  results.push({ name, ok, detail });
  if (!ok) {
    throw new Error(`${name}: ${detail}`);
  }
}

function run(args, input = '') {
  return new Promise((resolve) => {
    const child = spawn('docker', args, { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    child.on('error', (error) => {
      resolve({ code: 1, stdout, stderr: `${stderr}\n${error.message}` });
    });
    child.on('close', (code) => {
      resolve({ code: code ?? 1, stdout, stderr });
    });
    child.stdin.end(input);
  });
}

function psql(sql) {
  return run(
    ['exec', '-i', container, 'psql', '-U', 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-q'],
    sql,
  );
}

async function query(sql) {
  const result = await run(
    ['exec', '-i', container, 'psql', '-U', 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-q', '-t', '-A'],
    sql,
  );
  if (result.code !== 0) {
    throw new Error((result.stderr || result.stdout).trim());
  }
  return result.stdout.trim();
}

function combined(result) {
  return `${result.stdout}\n${result.stderr}`;
}

function assertError(result, fragment) {
  const text = combined(result);
  if (result.code === 0 || !text.toLowerCase().includes(fragment.toLowerCase())) {
    throw new Error(`saida inesperada (${result.code}): ${text.slice(0, 700)}`);
  }
}

async function reset() {
  const result = await psql(`
    alter table public.auditoria_eventos disable trigger auditoria_bloquear;
    alter table public.clinica_usuarios disable trigger vinculos_proteger;
    alter table public.usuarios_perfis disable trigger perfis_proteger;
    alter table public.clinicas disable trigger clinicas_proteger;
    delete from public.auditoria_eventos;
    delete from public.clinica_usuarios;
    delete from public.usuarios_perfis;
    delete from public.clinicas;
    delete from auth.users;
    alter table public.auditoria_eventos enable trigger auditoria_bloquear;
    alter table public.clinica_usuarios enable trigger vinculos_proteger;
    alter table public.usuarios_perfis enable trigger perfis_proteger;
    alter table public.clinicas enable trigger clinicas_proteger;
  `);
  if (result.code !== 0) {
    throw new Error(combined(result));
  }
}

async function counts() {
  return query(`
    select
      (select count(*) from public.clinicas) || '|' ||
      (select count(*) from public.usuarios_perfis) || '|' ||
      (select count(*) from public.clinica_usuarios) || '|' ||
      (select count(*) from public.auditoria_eventos);
  `);
}

async function snapshot() {
  return query(`
    select c.nome || '|' || up.nome_exibicao || '|' || up.atualizado_em::text || '|' ||
      (select count(*) from public.auditoria_eventos) || '|' ||
      (select count(*) from public.clinicas)
    from public.clinicas c
    join public.clinica_usuarios cu on cu.clinica_id = c.id
    join public.usuarios_perfis up on up.id = cu.usuario_id;
  `);
}

function hashes() {
  return query(`
    select coalesce(string_agg(
      n.nspname || '.' || p.proname || ':' || md5(pg_get_functiondef(p.oid)),
      ',' order by n.nspname, p.proname
    ), '')
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public', 'private')
      and not (n.nspname = 'private' and p.proname = 'estabelecer_clinica_inicial');
  `);
}

async function main() {
  const docker = await run(['version', '--format', '{{.Server.Version}}']);
  if (docker.code !== 0) {
    console.log(JSON.stringify({ ok: false, reason: 'docker-indisponivel' }));
    process.exit(2);
  }

  await run(['rm', '-f', container]);
  const started = await run([
    'run',
    '--rm',
    '-d',
    '--name',
    container,
    '-e',
    'POSTGRES_HOST_AUTH_METHOD=trust',
    '-e',
    'POSTGRES_PASSWORD=discard',
    'postgres:17',
  ]);
  if (started.code !== 0) {
    throw new Error(combined(started).slice(0, 700));
  }

  for (let attempt = 0; attempt < 30; attempt += 1) {
    const ready = await run(['exec', container, 'pg_isready', '-U', 'postgres']);
    if (ready.code === 0) break;
    if (attempt === 29) throw new Error('postgres descartavel nao ficou pronto');
    await delay(1000);
  }

  const stub = await psql(`
    create role anon nologin;
    create role authenticated nologin;
    create role service_role nologin;
    create role authenticator nologin;
    create schema auth;
    create table auth.users (
      id uuid primary key
    );
    create or replace function auth.uid()
    returns uuid
    language sql
    stable
    as $auth_uid$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
    $auth_uid$;
  `);
  if (stub.code !== 0) throw new Error(combined(stub).slice(0, 700));

  const appliedOriginal = await psql(originalSql);
  if (appliedOriginal.code !== 0) throw new Error(combined(appliedOriginal).slice(0, 900));
  const before = await hashes();

  const appliedCorrection = await psql(correctionSql);
  if (appliedCorrection.code !== 0) throw new Error(combined(appliedCorrection).slice(0, 900));
  record('outras funcoes preservadas', (await hashes()) === before);

  const definition = await query(`
    select pg_get_functiondef('private.estabelecer_clinica_inicial(text, text, uuid, text)'::regprocedure);
  `);
  record(
    'definicao com trava e sem atualizar perfil',
    definition.includes('pg_advisory_xact_lock(20261216, 1)') && !definition.includes('update public.usuarios_perfis'),
  );

  const privileges = await query(`
    select has_function_privilege('anon', 'private.estabelecer_clinica_inicial(text, text, uuid, text)', 'execute')
      || has_function_privilege('authenticated', 'private.estabelecer_clinica_inicial(text, text, uuid, text)', 'execute')
      || has_function_privilege('service_role', 'private.estabelecer_clinica_inicial(text, text, uuid, text)', 'execute')
      || has_function_privilege('public', 'private.estabelecer_clinica_inicial(text, text, uuid, text)', 'execute');
  `);
  record('execute fechado para anon, authenticated, service_role e public', privileges === 'f');

  await query(`insert into auth.users (id) values ('${userA}');`);
  const created = await psql(`
    select private.estabelecer_clinica_inicial('Clinica Ensaio', null, '${userA}'::uuid, 'Admin Ensaio');
  `);
  record('primeira criacao valida', created.code === 0 && (await counts()) === '1|1|1|1', combined(created).slice(0, 400));

  const beforeSecond = await snapshot();
  const second = await psql(`
    select private.estabelecer_clinica_inicial('Outra Clinica', null, '${userA}'::uuid, 'Nome Trocado');
  `);
  assertError(second, 'clinica inicial ja existe');
  record('segunda chamada recusada sem alterar dados', (await snapshot()) === beforeSecond);

  await reset();
  const missing = await psql(`
    select private.estabelecer_clinica_inicial('Clinica Fantasma', null, '${userMissing}'::uuid, 'Ninguem');
  `);
  assertError(missing, 'usuario de autenticacao inexistente');
  record('usuario auth inexistente nao grava', (await counts()) === '0|0|0|0');

  await query(`
    insert into auth.users (id) values ('${userProfile}');
    insert into public.usuarios_perfis (id, nome_exibicao, ativo)
    values ('${userProfile}', 'Nome Original', true);
  `);
  const profile = await psql(`
    select private.estabelecer_clinica_inicial('Clinica Perfil', null, '${userProfile}'::uuid, 'Nome Trocado');
  `);
  assertError(profile, 'usuario ja possui perfil');
  const profileName = await query(`select nome_exibicao from public.usuarios_perfis where id = '${userProfile}';`);
  record('perfil existente impede bootstrap e nao muda o nome', profileName === 'Nome Original' && (await counts()) === '0|1|0|0');

  await reset();
  await query(`
    insert into auth.users (id) values ('${userInactive}');
    insert into public.usuarios_perfis (id, nome_exibicao, ativo, desativado_em)
    values ('${userInactive}', 'Inativo', false, now());
  `);
  const inactive = await psql(`
    select private.estabelecer_clinica_inicial('Clinica Inativa', null, '${userInactive}'::uuid, 'Inativo');
  `);
  assertError(inactive, 'usuario inativo');
  record('perfil inativo nao grava clinica', (await counts()) === '0|1|0|0');

  await reset();
  const linked = await psql(`
    begin;
    insert into auth.users (id) values ('${userLink}');
    alter table public.clinica_usuarios drop constraint clinica_usuarios_clinica_id_fkey;
    alter table public.clinica_usuarios drop constraint clinica_usuarios_usuario_id_fkey;
    insert into public.clinica_usuarios (clinica_id, usuario_id, papel, ativo, concedido_por)
    values ('99999999-9999-4999-8999-999999999999', '${userLink}', 'administrador', true, null);
    select private.estabelecer_clinica_inicial('Clinica Vinculo', null, '${userLink}'::uuid, 'Admin Vinculo');
    commit;
  `);
  assertError(linked, 'usuario ja possui vinculo');
  const constraints = await query(`
    select count(*) from pg_constraint
    where conname in ('clinica_usuarios_clinica_id_fkey', 'clinica_usuarios_usuario_id_fkey');
  `);
  record('vinculo existente recusado e as chaves permanecem', constraints === '2' && (await counts()) === '0|0|0|0');

  await reset();
  for (const role of ['anon', 'authenticated', 'service_role']) {
    const denied = await psql(`
      set role ${role};
      select private.estabelecer_clinica_inicial('Clinica Cliente', null, '${userA}'::uuid, 'Admin');
    `);
    assertError(denied, 'permission denied');
    record(`chamada por ${role} recusada`, (await counts()) === '0|0|0|0');
  }

  await psql(`
    grant execute on function private.estabelecer_clinica_inicial(text, text, uuid, text) to authenticated;
  `);
  try {
    const session = await psql(`
      select set_config('request.jwt.claim.sub', '${userA}', false);
      set role authenticated;
      select private.estabelecer_clinica_inicial('Clinica App', null, '${userA}'::uuid, 'Admin App');
    `);
    assertError(session, 'sessao de aplicativo nao pode estabelecer a clinica inicial');
    record('sessao autenticada recusada mesmo com execute temporario', (await counts()) === '0|0|0|0');
  } finally {
    await psql(`
      revoke all on function private.estabelecer_clinica_inicial(text, text, uuid, text)
      from authenticated;
    `);
  }
  const closedAgain = await query(`
    select has_function_privilege('authenticated', 'private.estabelecer_clinica_inicial(text, text, uuid, text)', 'execute');
  `);
  record('execute temporario foi revogado', closedAgain === 'f');

  await query(`insert into auth.users (id) values ('${userA}'), ('${userB}');`);
  const startedAt = Date.now();
  const firstCall = psql(`
    begin;
    select private.estabelecer_clinica_inicial('Clinica Corrida', null, '${userA}'::uuid, 'Admin A');
    select pg_sleep(3);
    commit;
  `);
  await delay(400);
  const overlapping = await psql(`
    select private.estabelecer_clinica_inicial('Clinica Duplicada', null, '${userB}'::uuid, 'Admin B');
  `);
  const leader = await firstCall;
  const waited = Date.now() - startedAt;
  assertError(overlapping, 'clinica inicial ja existe');
  record(
    'chamadas sobrepostas criam uma clinica e a segunda espera a trava',
    leader.code === 0 && waited >= 2000 && (await counts()) === '1|1|1|1' && (await query(`select nome from public.clinicas;`)) === 'Clinica Corrida',
    `espera=${waited} leader=${leader.code} ${combined(leader).slice(0, 200)} ${combined(overlapping).slice(0, 200)}`,
  );

  for (let round = 1; round <= 3; round += 1) {
    await reset();
    await query(`insert into auth.users (id) values ('${userA}'), ('${userB}');`);
    const [left, right] = await Promise.all([
      psql(`select private.estabelecer_clinica_inicial('Clinica A', null, '${userA}'::uuid, 'Admin A');`),
      psql(`select private.estabelecer_clinica_inicial('Clinica B', null, '${userB}'::uuid, 'Admin B');`),
    ]);
    const successes = [left, right].filter((item) => item.code === 0).length;
    const refusals = [left, right].filter((item) => combined(item).includes('clinica inicial ja existe')).length;
    record(
      `corrida simultanea ${round}`,
      successes === 1 && refusals === 1 && (await counts()) === '1|1|1|1',
      `codes=${left.code},${right.code} counts=${await counts()}`,
    );
  }

  await reset();
  await query(`insert into auth.users (id) values ('${userA}');`);
  const invalid = await psql(`
    select private.estabelecer_clinica_inicial('Clinica Ruim', ' 12345', '${userA}'::uuid, 'Admin Ensaio');
  `);
  assertError(invalid, 'documento da clinica invalido');
  record('erro de validacao nao grava auditoria nem clinica', (await counts()) === '0|0|0|0');

  console.log(JSON.stringify({ ok: true, tests: results.length }, null, 2));
}

try {
  await main();
} catch (error) {
  const message = error instanceof Error ? error.message : 'falha desconhecida';
  console.log(JSON.stringify({ ok: false, completed: results, error: message.slice(0, 1200) }, null, 2));
  process.exitCode = 1;
} finally {
  await run(['rm', '-f', container]);
}
