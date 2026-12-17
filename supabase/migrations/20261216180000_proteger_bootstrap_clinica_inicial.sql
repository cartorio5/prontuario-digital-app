-- Correcao do bootstrap da primeira clinica.
-- Projeto autorizado: bxqgbsunyphlfbcmmrki.
-- Nao reaplica 20261214180000 e nao cria usuario, clinica nem dado clinico.
-- Altera somente private.estabelecer_clinica_inicial e reafirma o revoke do seu execute.

do $$
begin
  if current_user in ('anon', 'authenticated', 'authenticator', 'service_role') then
    raise exception 'migration nao pode rodar com o papel do aplicativo';
  end if;

  if to_regprocedure('private.estabelecer_clinica_inicial(text, text, uuid, text)') is null then
    raise exception 'a funcao de bootstrap ainda nao existe';
  end if;

  if pg_catalog.pg_get_userbyid((
    select p.proowner
    from pg_catalog.pg_proc p
    join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'private'
      and p.proname = 'estabelecer_clinica_inicial'
      and pg_catalog.pg_get_function_identity_arguments(p.oid) = 'p_clinica_nome text, p_documento text, p_admin_id uuid, p_admin_nome text'
  )) is distinct from current_user then
    raise exception 'somente o dono da funcao pode corrigir o bootstrap';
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
  -- A sessao do aplicativo sai antes da trava, para nao ocupar a fila do operador.
  if (select auth.uid()) is not null then
    raise exception 'sessao de aplicativo nao pode estabelecer a clinica inicial';
  end if;

  -- Chave fixa e exclusiva deste bootstrap: pg_advisory_xact_lock(20261216, 1).
  -- 20261216 identifica a correcao; 1 e o unico objeto protegido por ela.
  -- Nao reutilizar este par em outra rotina. A trava dura ate o fim da transacao.
  perform pg_catalog.pg_advisory_xact_lock(20261216, 1);

  if exists (select 1 from public.clinicas) then
    raise exception 'clinica inicial ja existe';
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
    raise exception 'usuario ja possui perfil';
  end if;

  if exists (
    select 1
    from public.clinica_usuarios cu
    where cu.usuario_id = p_admin_id
  ) then
    raise exception 'usuario ja possui vinculo';
  end if;

  -- Sem bloco exception: qualquer falha aborta a transacao inteira.
  insert into public.usuarios_perfis (id, nome_exibicao, ativo)
  values (p_admin_id, p_admin_nome, true);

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
  'Bootstrap unico da primeira clinica. Trava pg_advisory_xact_lock(20261216, 1). Execute restrito ao dono.';

do $$
declare
  v_definer boolean;
  v_config text[];
begin
  select p.prosecdef, p.proconfig
    into v_definer, v_config
  from pg_catalog.pg_proc p
  join pg_catalog.pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'private'
    and p.proname = 'estabelecer_clinica_inicial'
    and pg_catalog.pg_get_function_identity_arguments(p.oid) = 'p_clinica_nome text, p_documento text, p_admin_id uuid, p_admin_nome text';

  if not coalesce(v_definer, false) then
    raise exception 'bootstrap precisa permanecer security definer';
  end if;

  if not exists (
    select 1
    from pg_catalog.unnest(coalesce(v_config, array[]::text[])) as cfg
    where cfg like 'search_path=%'
      and cfg not like '%public%'
      and cfg not like '%auth%'
  ) then
    raise exception 'search_path inseguro na funcao de bootstrap';
  end if;

  if has_function_privilege('public', 'private.estabelecer_clinica_inicial(text, text, uuid, text)', 'execute')
     or has_function_privilege('anon', 'private.estabelecer_clinica_inicial(text, text, uuid, text)', 'execute')
     or has_function_privilege('authenticated', 'private.estabelecer_clinica_inicial(text, text, uuid, text)', 'execute')
     or has_function_privilege('service_role', 'private.estabelecer_clinica_inicial(text, text, uuid, text)', 'execute')
  then
    raise exception 'execute do bootstrap ficou aberto';
  end if;
end
$$;
