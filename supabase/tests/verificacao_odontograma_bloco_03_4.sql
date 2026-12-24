-- Somente leitura. Confere o bloco 4 da Fase 3 depois da migration.

select
  c.relname as tabela,
  c.relrowsecurity as rls,
  c.relforcerowsecurity as rls_forcado
from pg_catalog.pg_class c
join pg_catalog.pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('odontograma_marcas', 'mapa_facial_notas')
order by c.relname;

select p.proname, p.prosecdef
from pg_catalog.pg_proc p
join pg_catalog.pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('registrar_marca_odontograma', 'registrar_nota_mapa_facial')
order by p.proname;
