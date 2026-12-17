-- Verificacao somente leitura. Rodar depois da migration
-- 20261214180000_fundacao_multiclinica_rls.sql, no projeto
-- bxqgbsunyphlfbcmmrki, como postgres.
-- Nao cria clinica, usuario, permissao nem evento. Nao desfaz a migration.

select current_user as papel, rolbypassrls
from pg_catalog.pg_roles
where rolname = current_user;

select
  to_regclass('public.clinicas') as clinicas,
  to_regclass('public.usuarios_perfis') as perfis,
  to_regclass('public.clinica_usuarios') as vinculos,
  to_regclass('public.papeis_permissoes') as permissoes,
  to_regclass('public.auditoria_eventos') as auditoria,
  to_regclass('auth.users') as auth_users,
  to_regnamespace('private') as esquema_private,
  to_regprocedure('auth.uid()') as auth_uid;

select c.relname, c.relrowsecurity as rls, c.relforcerowsecurity as rls_forcado
from pg_catalog.pg_class c
join pg_catalog.pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in (
    'clinicas',
    'usuarios_perfis',
    'clinica_usuarios',
    'papeis_permissoes',
    'auditoria_eventos'
  )
order by c.relname;

select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in (
    'clinicas',
    'usuarios_perfis',
    'clinica_usuarios',
    'papeis_permissoes',
    'auditoria_eventos'
  )
  and grantee in ('anon', 'authenticated', 'service_role', 'public')
order by grantee, table_name, privilege_type;

select grantee, table_name, privilege_type, column_name
from information_schema.role_column_grants
where table_schema = 'public'
  and table_name in (
    'clinicas',
    'usuarios_perfis',
    'clinica_usuarios',
    'papeis_permissoes',
    'auditoria_eventos'
  )
  and grantee in ('anon', 'authenticated', 'service_role', 'public')
order by grantee, table_name, privilege_type, column_name;

select count(*) as permissoes_catalogo
from public.papeis_permissoes;

select p.proname, n.nspname, p.prosecdef as security_definer, p.proconfig
from pg_catalog.pg_proc p
join pg_catalog.pg_namespace n on n.oid = p.pronamespace
where (n.nspname = 'private' or p.proname = 'definir_papel')
order by n.nspname, p.proname;

select pol.polname, pol.polrelid::regclass as tabela
from pg_catalog.pg_policy pol
join pg_catalog.pg_class c on c.oid = pol.polrelid
join pg_catalog.pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
order by tabela::text, pol.polname;

select schemaname, tablename
from pg_catalog.pg_publication_tables
where schemaname = 'public'
  and tablename in (
    'clinicas',
    'usuarios_perfis',
    'clinica_usuarios',
    'papeis_permissoes',
    'auditoria_eventos'
  );
