-- Desfaz somente o bloco 3 da Fase 3.
-- Recusa o rollback se já existir produto, lote ou procedimento.

do $$
begin
  if current_user in ('anon', 'authenticated', 'authenticator', 'service_role') then
    raise exception 'rollback nao pode rodar com o papel do aplicativo';
  end if;

  if (to_regclass('public.produtos') is not null and exists (select 1 from public.produtos))
     or (to_regclass('public.lotes') is not null and exists (select 1 from public.lotes))
     or (to_regclass('public.procedimentos') is not null and exists (select 1 from public.procedimentos)) then
    raise exception 'rollback recusado porque ja existe material ou procedimento';
  end if;
end
$$;

drop function if exists public.registrar_procedimento(uuid, uuid, text, uuid, numeric, boolean);
drop function if exists public.cadastrar_lote(uuid, text, text, date, numeric, boolean);
drop trigger if exists procedimentos_proteger on public.procedimentos;
drop trigger if exists lotes_proteger on public.lotes;
drop trigger if exists produtos_proteger on public.produtos;
drop table if exists public.procedimentos;
drop table if exists public.lotes;
drop table if exists public.produtos;
drop function if exists private.proteger_procedimento();
drop function if exists private.proteger_material();

delete from public.papeis_permissoes
where permissao in ('materiais.ler', 'materiais.gravar');
