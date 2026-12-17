-- Rollback manual desta correcao. Nao fica em supabase/migrations.
-- Restaura o corpo anterior de private.estabelecer_clinica_inicial.
-- Nao reaplica e nao desfaz 20261214180000.
-- Recusa a restauracao se ja existir clinica, porque o corpo anterior
-- criaria outra clinica numa segunda chamada.
-- Projeto autorizado: bxqgbsunyphlfbcmmrki.

do $$
begin
  if current_user in ('anon', 'authenticated', 'authenticator', 'service_role') then
    raise exception 'rollback nao pode rodar com o papel do aplicativo';
  end if;

  if to_regclass('public.clinicas') is not null and exists (select 1 from public.clinicas) then
    raise exception 'rollback do bootstrap recusado porque ja existe clinica';
  end if;
end
$$;

create or replace function private.estabelecer_clinica_inicial(
  p_clinica_nome text,
  p_documento text,
  p_admin_id uuid,
  p_admin_nome text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_clinica_id uuid;
begin
  if (select auth.uid()) is not null then
    raise exception 'sessao de aplicativo nao pode estabelecer a clinica inicial';
  end if;

  if p_admin_id is null
     or not exists (select 1 from auth.users u where u.id = p_admin_id) then
    raise exception 'usuario de autenticacao inexistente';
  end if;

  if p_clinica_nome is null
     or p_clinica_nome <> btrim(p_clinica_nome)
     or char_length(p_clinica_nome) not between 2 and 160 then
    raise exception 'nome da clinica invalido';
  end if;

  if p_admin_nome is null
     or p_admin_nome <> btrim(p_admin_nome)
     or char_length(p_admin_nome) not between 2 and 160 then
    raise exception 'nome do administrador invalido';
  end if;

  if p_documento is not null and (
    p_documento <> btrim(p_documento)
    or char_length(p_documento) not between 5 and 40
  ) then
    raise exception 'documento da clinica invalido';
  end if;

  if exists (
    select 1
    from public.usuarios_perfis up
    where up.id = p_admin_id
      and not up.ativo
  ) then
    raise exception 'usuario inativo';
  end if;

  if exists (select 1 from public.usuarios_perfis up where up.id = p_admin_id) then
    update public.usuarios_perfis
    set nome_exibicao = p_admin_nome
    where id = p_admin_id
      and ativo;
  else
    insert into public.usuarios_perfis (id, nome_exibicao, ativo)
    values (p_admin_id, p_admin_nome, true);
  end if;

  insert into public.clinicas (nome, documento)
  values (p_clinica_nome, p_documento)
  returning id into v_clinica_id;

  insert into public.clinica_usuarios (
    clinica_id, usuario_id, papel, ativo, concedido_por
  ) values (
    v_clinica_id, p_admin_id, 'administrador', true, null
  );

  insert into public.auditoria_eventos (
    clinica_id, ator_id, acao, entidade, entidade_id, detalhes
  ) values (
    v_clinica_id,
    null,
    'clinica.estabelecida',
    'clinicas',
    v_clinica_id,
    pg_catalog.jsonb_build_object('origem', 'operador_do_banco', 'admin_id', p_admin_id)
  );

  return v_clinica_id;
end;
$$;

revoke all on function private.estabelecer_clinica_inicial(text, text, uuid, text)
  from public, anon, authenticated, service_role;

comment on function private.estabelecer_clinica_inicial(text, text, uuid, text) is
  'Bootstrap anterior, restaurado pelo rollback. Ainda cria outra clinica a cada chamada.';
