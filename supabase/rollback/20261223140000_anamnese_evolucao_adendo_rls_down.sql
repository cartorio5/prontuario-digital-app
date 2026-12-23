-- Desfaz somente o bloco 2 da Fase 3. Não remove paciente nem a fundação.
-- Recusa o rollback se já existir anamnese, evolução ou adendo.

do $$
begin
  if current_user in ('anon', 'authenticated', 'authenticator', 'service_role') then
    raise exception 'rollback nao pode rodar com o papel do aplicativo';
  end if;

  if (to_regclass('public.anamneses') is not null and exists (select 1 from public.anamneses))
     or (to_regclass('public.evolucoes') is not null and exists (select 1 from public.evolucoes))
     or (to_regclass('public.adendos') is not null and exists (select 1 from public.adendos)) then
    raise exception 'rollback recusado porque ja existe registro clinico';
  end if;
end
$$;

drop function if exists public.registrar_adendo(uuid, uuid, text, uuid, text, boolean);
drop function if exists public.registrar_evolucao(uuid, uuid, text, text, text, boolean);
drop function if exists public.salvar_anamnese(uuid, uuid, text, text, text, text, text, text, text, boolean);
drop trigger if exists adendos_proteger_alvo on public.adendos;
drop trigger if exists adendos_proteger_base on public.adendos;
drop trigger if exists evolucoes_proteger on public.evolucoes;
drop trigger if exists anamneses_proteger on public.anamneses;
drop table if exists public.adendos;
drop table if exists public.evolucoes;
drop table if exists public.anamneses;
drop function if exists private.proteger_adendo();
drop function if exists private.proteger_registro_clinico();
drop function if exists private.texto_clinico(text, boolean);

delete from public.papeis_permissoes
where permissao in ('prontuario.ler', 'prontuario.gravar');
