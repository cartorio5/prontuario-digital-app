-- Desfaz somente o bloco 1 da Fase 3. Não remove a fundação de identidade.
-- Recusa o rollback se já existir paciente, para não apagar cadastro.

do $$
begin
  if current_user in ('anon', 'authenticated', 'authenticator', 'service_role') then
    raise exception 'rollback nao pode rodar com o papel do aplicativo';
  end if;

  if to_regclass('public.pacientes') is not null
     and exists (select 1 from public.pacientes) then
    raise exception 'rollback recusado porque ja existe paciente';
  end if;
end
$$;

drop function if exists public.cadastrar_paciente(uuid, text, text, text, boolean);
drop trigger if exists responsaveis_proteger on public.responsaveis_legais;
drop trigger if exists pacientes_proteger on public.pacientes;
drop table if exists public.responsaveis_legais;
drop table if exists public.pacientes;
drop function if exists private.proteger_responsavel();
drop function if exists private.proteger_paciente();
drop function if exists private.nome_tem_tres_letras(text);
drop function if exists private.tem_permissao(uuid, text);

delete from public.papeis_permissoes
where permissao in ('pacientes.ler', 'pacientes.cadastrar');
