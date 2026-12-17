-- Rollback manual. Nao fica em supabase/migrations e nao deve ser aplicado sozinho.
-- Usar somente se a migration 20261214180000_fundacao_multiclinica_rls
-- tiver sido aplicada no projeto bxqgbsunyphlfbcmmrki e precisar ser desfeita
-- antes de existir dado clinico. Nao apaga auth.users e nao toca outro projeto.

do $$
begin
  if current_user in ('anon', 'authenticated', 'authenticator', 'service_role') then
    raise exception 'rollback nao pode rodar com o papel do aplicativo';
  end if;

  if to_regclass('public.auditoria_eventos') is not null then
    drop trigger if exists auditoria_bloquear on public.auditoria_eventos;
  end if;
  if to_regclass('public.clinica_usuarios') is not null then
    drop trigger if exists vinculos_proteger on public.clinica_usuarios;
  end if;
  if to_regclass('public.usuarios_perfis') is not null then
    drop trigger if exists perfis_proteger on public.usuarios_perfis;
  end if;
  if to_regclass('public.clinicas') is not null then
    drop trigger if exists clinicas_proteger on public.clinicas;
    drop policy if exists clinicas_select_vinculo on public.clinicas;
    drop policy if exists clinicas_update_admin on public.clinicas;
  end if;
  if to_regclass('public.usuarios_perfis') is not null then
    drop policy if exists perfis_select_proprio_ou_colega on public.usuarios_perfis;
    drop policy if exists perfis_update_proprio_nome on public.usuarios_perfis;
  end if;
  if to_regclass('public.clinica_usuarios') is not null then
    drop policy if exists membros_select_da_clinica on public.clinica_usuarios;
  end if;
  if to_regclass('public.papeis_permissoes') is not null then
    drop policy if exists permissoes_select_catalogo on public.papeis_permissoes;
  end if;
  if to_regclass('public.auditoria_eventos') is not null then
    drop policy if exists auditoria_select_admin_ou_propria on public.auditoria_eventos;
  end if;
end
$$;

-- Politicas ja foram removidas. clinica_usuarios sai antes dos pais por causa das chaves.
drop table if exists public.auditoria_eventos;
drop table if exists public.papeis_permissoes;
drop table if exists public.clinica_usuarios;
drop table if exists public.usuarios_perfis;
drop table if exists public.clinicas;

drop function if exists public.definir_papel(uuid, uuid, text);
drop function if exists private.bloquear_auditoria();
drop function if exists private.proteger_vinculo();
drop function if exists private.proteger_perfil();
drop function if exists private.proteger_clinica();
drop function if exists private.estabelecer_clinica_inicial(text, text, uuid, text);
drop function if exists private.definir_papel(uuid, uuid, text);
drop function if exists private.registrar_auditoria(uuid, text, text, uuid, jsonb);
drop function if exists private.eh_admin_da_clinica(uuid);
drop function if exists private.papel_na_clinica(uuid);
drop function if exists private.clinicas_ativas_do_usuario();
drop function if exists private.usuario_esta_ativo();

drop schema if exists private;
