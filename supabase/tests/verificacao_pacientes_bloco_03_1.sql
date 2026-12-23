-- Somente leitura. Confere o bloco 1 da Fase 3 depois da migration.

select
  c.relname as tabela,
  c.relrowsecurity as rls,
  c.relforcerowsecurity as rls_forcado
from pg_catalog.pg_class c
join pg_catalog.pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('pacientes', 'responsaveis_legais')
order by c.relname;

select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('pacientes', 'responsaveis_legais')
  and grantee in ('anon', 'authenticated', 'service_role', 'public')
order by table_name, grantee, privilege_type;

select p.proname, p.prosecdef
from pg_catalog.pg_proc p
join pg_catalog.pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname = 'cadastrar_paciente';
