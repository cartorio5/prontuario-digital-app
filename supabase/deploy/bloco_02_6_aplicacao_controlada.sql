-- Aplicacao controlada do Bloco 02.6.
-- Destino unico: prontuario-digital-app-br, Project ID bxqgbsunyphlfbcmmrki.
-- Nao executar pelo MCP somente leitura. Colar no SQL Editor como postgres.
-- Se qualquer comando falhar, executar rollback nesta mesma sessao.
-- Nao cria usuario, paciente nem prontuario.

begin;

select set_config(
  'bloco026.usuarios_antes',
  (select count(*)::text from auth.users),
  true
);

do $$
begin
  if current_setting('server_version_num')::int < 150000 then
    raise exception 'postgres anterior a 15';
  end if;

  if current_user in ('anon', 'authenticated', 'authenticator', 'service_role') then
    raise exception 'papel do aplicativo recusado';
  end if;

  if not coalesce((
    select rolbypassrls from pg_catalog.pg_roles where rolname = current_user
  ), false) then
    raise exception 'papel sem bypassrls';
  end if;

  if to_regprocedure('auth.uid()') is null then
    raise exception 'auth.uid ausente';
  end if;

  if not has_table_privilege(current_user, 'auth.users', 'REFERENCES') then
    raise exception 'sem references em auth.users';
  end if;

  if to_regnamespace('private') is not null
     or to_regclass('public.clinicas') is not null
     or to_regclass('public.usuarios_perfis') is not null
     or to_regclass('public.clinica_usuarios') is not null
     or to_regclass('public.papeis_permissoes') is not null
     or to_regclass('public.auditoria_eventos') is not null then
    raise exception 'objetos da fundacao ja existem';
  end if;
end
$$;

-- Migration preparada no Bloco 02.4 e ainda nao aplicada.
-- Aplicar somente no projeto prontuario-digital-app-br (bxqgbsunyphlfbcmmrki),
-- regiao sa-east-1, depois de aprovacao explicita.
-- Nao ha tabela clinica, bucket nem cadastro de usuario nesta migration.
-- O aplicativo nao recebe service_role e nao escolhe o ator da auditoria.

do $$
begin
  if current_user in ('anon', 'authenticated', 'authenticator', 'service_role') then
    raise exception 'migration nao pode rodar com o papel do aplicativo';
  end if;

  -- FORCE RLS nao se aplica a quem tem bypassrls. As funcoes definer precisam
  -- desse papel para ler vinculos sem recursao nas politicas.
  if not coalesce((
    select rolbypassrls
    from pg_catalog.pg_roles
    where rolname = current_user
  ), false) then
    raise exception 'migration precisa de bypassrls no papel que cria as funcoes';
  end if;
end
$$;

create schema if not exists private;

revoke all on schema private from public, anon, authenticated, service_role;
grant usage on schema private to authenticated;

create table public.clinicas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  documento text,
  ativa boolean not null default true,
  criada_em timestamptz not null default now(),
  atualizada_em timestamptz not null default now(),
  constraint clinicas_nome_limpo check (
    nome = btrim(nome)
    and char_length(nome) between 2 and 160
  ),
  constraint clinicas_documento_limpo check (
    documento is null
    or (
      documento = btrim(documento)
      and char_length(documento) between 5 and 40
    )
  ),
  constraint clinicas_documento_unico unique (documento)
);

create table public.usuarios_perfis (
  id uuid primary key references auth.users (id) on delete restrict,
  nome_exibicao text not null,
  ativo boolean not null default true,
  desativado_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint usuarios_perfis_nome_limpo check (
    nome_exibicao = btrim(nome_exibicao)
    and char_length(nome_exibicao) between 2 and 160
  ),
  constraint usuarios_perfis_desativacao_coerente check (
    (ativo and desativado_em is null)
    or (not ativo and desativado_em is not null)
  )
);

create table public.clinica_usuarios (
  id uuid primary key default gen_random_uuid(),
  clinica_id uuid not null references public.clinicas (id) on delete restrict,
  usuario_id uuid not null references public.usuarios_perfis (id) on delete restrict,
  papel text not null check (papel in ('administrador', 'profissional', 'funcionario')),
  ativo boolean not null default true,
  concedido_por uuid references public.usuarios_perfis (id) on delete restrict,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint clinica_usuarios_vinculo_unico unique (clinica_id, usuario_id)
);

create table public.papeis_permissoes (
  papel text not null check (papel in ('administrador', 'profissional', 'funcionario')),
  permissao text not null check (permissao ~ '^[a-z]+(\.[a-z_]+)+$'),
  descricao text not null check (char_length(btrim(descricao)) between 3 and 200),
  primary key (papel, permissao)
);

create table public.auditoria_eventos (
  id uuid primary key default gen_random_uuid(),
  clinica_id uuid not null references public.clinicas (id) on delete restrict,
  ator_id uuid references public.usuarios_perfis (id) on delete restrict,
  acao text not null check (acao ~ '^[a-z][a-z0-9_.]{2,79}$'),
  entidade text not null check (entidade ~ '^[a-z][a-z0-9_]{2,79}$'),
  entidade_id uuid,
  ocorrido_em timestamptz not null default now(),
  detalhes jsonb not null default '{}'::jsonb,
  constraint auditoria_eventos_detalhes_objeto check (jsonb_typeof(detalhes) = 'object')
);

create index clinica_usuarios_usuario_ativo_idx
  on public.clinica_usuarios (usuario_id)
  where ativo;

create index clinica_usuarios_clinica_ativa_idx
  on public.clinica_usuarios (clinica_id)
  where ativo;

create index clinica_usuarios_admins_ativos_idx
  on public.clinica_usuarios (clinica_id)
  where papel = 'administrador' and ativo;

create index clinica_usuarios_concedido_por_idx
  on public.clinica_usuarios (concedido_por);

create index auditoria_eventos_clinica_ocorrido_idx
  on public.auditoria_eventos (clinica_id, ocorrido_em desc);

create index auditoria_eventos_ator_idx
  on public.auditoria_eventos (ator_id, ocorrido_em desc);

insert into public.papeis_permissoes (papel, permissao, descricao) values
  ('administrador', 'clinica.ler', 'Ler a clinica do proprio vinculo'),
  ('administrador', 'clinica.atualizar', 'Atualizar dados cadastrais da propria clinica'),
  ('administrador', 'membros.ler', 'Listar membros da propria clinica'),
  ('administrador', 'membros.definir_papel', 'Alterar o papel de outro membro da propria clinica'),
  ('administrador', 'membros.desativar', 'Desativar o vinculo de outro membro da propria clinica'),
  ('administrador', 'auditoria.ler', 'Ler a auditoria da propria clinica'),
  ('profissional', 'clinica.ler', 'Ler a clinica do proprio vinculo'),
  ('profissional', 'membros.ler', 'Listar membros da propria clinica'),
  ('funcionario', 'clinica.ler', 'Ler a clinica do proprio vinculo'),
  ('funcionario', 'membros.ler', 'Listar membros da propria clinica');

create or replace function private.usuario_esta_ativo()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.usuarios_perfis up
    where up.id = (select auth.uid())
      and up.ativo
  );
$$;

create or replace function private.clinicas_ativas_do_usuario()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select cu.clinica_id
  from public.clinica_usuarios cu
  join public.clinicas c on c.id = cu.clinica_id
  where cu.usuario_id = (select auth.uid())
    and cu.ativo
    and c.ativa
    and private.usuario_esta_ativo();
$$;

create or replace function private.papel_na_clinica(p_clinica_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select cu.papel
  from public.clinica_usuarios cu
  join public.clinicas c on c.id = cu.clinica_id
  where cu.clinica_id = p_clinica_id
    and cu.usuario_id = (select auth.uid())
    and cu.ativo
    and c.ativa
    and private.usuario_esta_ativo();
$$;

create or replace function private.eh_admin_da_clinica(p_clinica_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.clinica_usuarios cu
    join public.clinicas c on c.id = cu.clinica_id
    where cu.clinica_id = p_clinica_id
      and cu.usuario_id = (select auth.uid())
      and cu.papel = 'administrador'
      and cu.ativo
      and c.ativa
      and private.usuario_esta_ativo()
  );
$$;

create or replace function private.registrar_auditoria(
  p_clinica_id uuid,
  p_acao text,
  p_entidade text,
  p_entidade_id uuid,
  p_detalhes jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null or not private.usuario_esta_ativo() then
    raise exception 'sessao invalida';
  end if;

  if p_clinica_id is null
     or p_clinica_id not in (select private.clinicas_ativas_do_usuario()) then
    raise exception 'clinica fora do vinculo';
  end if;

  insert into public.auditoria_eventos (
    clinica_id, ator_id, acao, entidade, entidade_id, detalhes
  ) values (
    p_clinica_id,
    (select auth.uid()),
    p_acao,
    p_entidade,
    p_entidade_id,
    coalesce(p_detalhes, '{}'::jsonb)
  );
end;
$$;

create or replace function private.definir_papel(
  p_clinica_id uuid,
  p_usuario_id uuid,
  p_papel text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_papel_atual text;
  v_ativo boolean;
  v_admins integer;
begin
  if (select auth.uid()) is null or not private.usuario_esta_ativo() then
    raise exception 'sessao invalida';
  end if;

  if p_usuario_id = (select auth.uid()) then
    raise exception 'o proprio papel nao pode ser alterado';
  end if;

  if p_papel is null or p_papel not in ('administrador', 'profissional', 'funcionario') then
    raise exception 'papel invalido';
  end if;

  if not private.eh_admin_da_clinica(p_clinica_id) then
    raise exception 'apenas administrador da clinica';
  end if;

  -- Trava a clinica antes de contar administradores. A segunda sessao espera.
  perform 1
  from public.clinicas
  where id = p_clinica_id
    and ativa
  for update;

  if not found then
    raise exception 'clinica indisponivel';
  end if;

  select cu.papel, cu.ativo
    into v_papel_atual, v_ativo
  from public.clinica_usuarios cu
  where cu.clinica_id = p_clinica_id
    and cu.usuario_id = p_usuario_id
  for update;

  if not found then
    raise exception 'vinculo inexistente';
  end if;

  if not v_ativo then
    raise exception 'vinculo inativo';
  end if;

  if not exists (
    select 1
    from public.usuarios_perfis up
    where up.id = p_usuario_id
      and up.ativo
  ) then
    raise exception 'usuario inativo';
  end if;

  if v_papel_atual = 'administrador' and p_papel <> 'administrador' then
    select count(*)
      into v_admins
    from public.clinica_usuarios cu
    where cu.clinica_id = p_clinica_id
      and cu.papel = 'administrador'
      and cu.ativo
      and cu.usuario_id <> p_usuario_id;

    if v_admins < 1 then
      raise exception 'a clinica precisa manter um administrador ativo';
    end if;
  end if;

  update public.clinica_usuarios
  set papel = p_papel,
      concedido_por = (select auth.uid()),
      atualizado_em = pg_catalog.now()
  where clinica_id = p_clinica_id
    and usuario_id = p_usuario_id;

  perform private.registrar_auditoria(
    p_clinica_id,
    'membro.papel_definido',
    'clinica_usuarios',
    p_usuario_id,
    pg_catalog.jsonb_build_object('papel', p_papel)
  );
end;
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

create or replace function public.definir_papel(
  p_clinica_id uuid,
  p_usuario_id uuid,
  p_papel text
)
returns void
language sql
security invoker
set search_path = ''
as $$
  select private.definir_papel(p_clinica_id, p_usuario_id, p_papel);
$$;

create or replace function private.proteger_clinica()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    raise exception 'clinica nao pode ser apagada';
  end if;

  if tg_op = 'INSERT' then
    if (select auth.uid()) is not null then
      raise exception 'clinica nao pode ser criada pela sessao do aplicativo';
    end if;
    return new;
  end if;

  if (select auth.uid()) is not null
     and (
       new.id is distinct from old.id
       or new.ativa is distinct from old.ativa
       or new.criada_em is distinct from old.criada_em
     ) then
    raise exception 'campo protegido da clinica';
  end if;

  new.atualizada_em := pg_catalog.now();
  return new;
end;
$$;

create or replace function private.proteger_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    if (select auth.uid()) is not null then
      raise exception 'perfil nao pode ser apagado pela sessao do aplicativo';
    end if;
    return old;
  end if;

  if tg_op = 'INSERT' then
    if (select auth.uid()) is not null then
      raise exception 'auto cadastro de perfil proibido';
    end if;
    return new;
  end if;

  if (select auth.uid()) is not null
     and (
       new.id is distinct from old.id
       or new.ativo is distinct from old.ativo
       or new.desativado_em is distinct from old.desativado_em
       or new.criado_em is distinct from old.criado_em
     ) then
    raise exception 'campo protegido do perfil';
  end if;

  new.atualizado_em := pg_catalog.now();
  return new;
end;
$$;

create or replace function private.proteger_vinculo()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_clinica uuid;
  v_usuario uuid;
  v_deixa_de_ser_admin boolean;
  v_outros integer;
begin
  if tg_op = 'DELETE' then
    v_clinica := old.clinica_id;
    v_usuario := old.usuario_id;
    v_deixa_de_ser_admin := old.papel = 'administrador' and old.ativo;
  else
    v_clinica := new.clinica_id;
    v_usuario := new.usuario_id;

    if tg_op = 'UPDATE' and (
      new.clinica_id is distinct from old.clinica_id
      or new.usuario_id is distinct from old.usuario_id
    ) then
      raise exception 'vinculo nao pode mudar de clinica';
    end if;

    if (select auth.uid()) is not null and v_usuario = (select auth.uid()) then
      if tg_op = 'INSERT' then
        raise exception 'auto vinculo proibido';
      end if;
      if new.papel is distinct from old.papel or new.ativo is distinct from old.ativo then
        raise exception 'o proprio papel nao pode ser alterado';
      end if;
    end if;

    if (select auth.uid()) is not null
       and new.concedido_por is distinct from (select auth.uid())
       and (
         tg_op = 'INSERT'
         or new.concedido_por is distinct from old.concedido_por
       ) then
      raise exception 'concessao de papel nao pode ser forjada';
    end if;

    if (select auth.uid()) is not null and not private.eh_admin_da_clinica(v_clinica) then
      if tg_op = 'INSERT' or new.papel is distinct from old.papel or new.ativo is distinct from old.ativo then
        raise exception 'apenas administrador da clinica';
      end if;
    end if;

    v_deixa_de_ser_admin := tg_op = 'UPDATE'
      and old.papel = 'administrador'
      and old.ativo
      and (new.papel <> 'administrador' or not new.ativo);
  end if;

  if v_deixa_de_ser_admin then
    perform 1
    from public.clinicas
    where id = v_clinica
    for update;

    select count(*)
      into v_outros
    from public.clinica_usuarios cu
    where cu.clinica_id = v_clinica
      and cu.papel = 'administrador'
      and cu.ativo
      and cu.usuario_id <> v_usuario;

    if v_outros < 1 then
      raise exception 'a clinica precisa manter um administrador ativo';
    end if;
  end if;

  if tg_op = 'DELETE' then
    if (select auth.uid()) is not null then
      raise exception 'vinculo nao pode ser apagado pela sessao do aplicativo';
    end if;
    return old;
  end if;

  if tg_op = 'UPDATE' then
    new.atualizado_em := pg_catalog.now();
  end if;

  return new;
end;
$$;

create or replace function private.bloquear_auditoria()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op <> 'INSERT' then
    raise exception 'auditoria e imutavel';
  end if;

  if new.ocorrido_em > pg_catalog.now() + interval '5 minutes' then
    raise exception 'data de auditoria invalida';
  end if;

  if (select auth.uid()) is not null
     and new.ator_id is distinct from (select auth.uid()) then
    raise exception 'ator da auditoria nao pode ser forjado';
  end if;

  if (select auth.uid()) is null and new.ator_id is not null then
    raise exception 'sessao ausente nao pode atribuir ator';
  end if;

  if pg_catalog.jsonb_typeof(new.detalhes) <> 'object'
     or pg_catalog.octet_length(new.detalhes::text) > 4000 then
    raise exception 'detalhes de auditoria invalidos';
  end if;

  return new;
end;
$$;

create trigger clinicas_proteger
  before insert or update or delete on public.clinicas
  for each row execute function private.proteger_clinica();

create trigger perfis_proteger
  before insert or update or delete on public.usuarios_perfis
  for each row execute function private.proteger_perfil();

create trigger vinculos_proteger
  before insert or update or delete on public.clinica_usuarios
  for each row execute function private.proteger_vinculo();

create trigger auditoria_bloquear
  before insert or update or delete on public.auditoria_eventos
  for each row execute function private.bloquear_auditoria();

alter table public.clinicas enable row level security;
alter table public.usuarios_perfis enable row level security;
alter table public.clinica_usuarios enable row level security;
alter table public.papeis_permissoes enable row level security;
alter table public.auditoria_eventos enable row level security;

alter table public.clinicas force row level security;
alter table public.usuarios_perfis force row level security;
alter table public.clinica_usuarios force row level security;
alter table public.papeis_permissoes force row level security;
alter table public.auditoria_eventos force row level security;

create policy clinicas_select_vinculo
  on public.clinicas
  for select
  to authenticated
  using (id in (select private.clinicas_ativas_do_usuario()));

create policy clinicas_update_admin
  on public.clinicas
  for update
  to authenticated
  using (private.eh_admin_da_clinica(id) and ativa)
  with check (private.eh_admin_da_clinica(id) and ativa);

create policy perfis_select_proprio_ou_colega
  on public.usuarios_perfis
  for select
  to authenticated
  using (
    id = (select auth.uid())
    or id in (
      select cu.usuario_id
      from public.clinica_usuarios cu
      where cu.clinica_id in (select private.clinicas_ativas_do_usuario())
        and cu.ativo
    )
  );

create policy perfis_update_proprio_nome
  on public.usuarios_perfis
  for update
  to authenticated
  using (id = (select auth.uid()) and ativo)
  with check (id = (select auth.uid()) and ativo);

create policy membros_select_da_clinica
  on public.clinica_usuarios
  for select
  to authenticated
  using (clinica_id in (select private.clinicas_ativas_do_usuario()));

create policy permissoes_select_catalogo
  on public.papeis_permissoes
  for select
  to authenticated
  using (private.usuario_esta_ativo());

create policy auditoria_select_admin_ou_propria
  on public.auditoria_eventos
  for select
  to authenticated
  using (
    private.eh_admin_da_clinica(clinica_id)
    or (
      ator_id = (select auth.uid())
      and clinica_id in (select private.clinicas_ativas_do_usuario())
    )
  );

revoke all on public.clinicas from public, anon, authenticated, service_role;
revoke all on public.usuarios_perfis from public, anon, authenticated, service_role;
revoke all on public.clinica_usuarios from public, anon, authenticated, service_role;
revoke all on public.papeis_permissoes from public, anon, authenticated, service_role;
revoke all on public.auditoria_eventos from public, anon, authenticated, service_role;

grant select (id, nome, documento, ativa, criada_em, atualizada_em)
  on public.clinicas to authenticated;
grant update (nome, documento) on public.clinicas to authenticated;

grant select (id, nome_exibicao, ativo, desativado_em, criado_em, atualizado_em)
  on public.usuarios_perfis to authenticated;
grant update (nome_exibicao) on public.usuarios_perfis to authenticated;

grant select on public.clinica_usuarios to authenticated;
grant select on public.papeis_permissoes to authenticated;
grant select on public.auditoria_eventos to authenticated;

revoke all on function private.usuario_esta_ativo()
  from public, anon, authenticated, service_role;
revoke all on function private.clinicas_ativas_do_usuario()
  from public, anon, authenticated, service_role;
revoke all on function private.papel_na_clinica(uuid)
  from public, anon, authenticated, service_role;
revoke all on function private.eh_admin_da_clinica(uuid)
  from public, anon, authenticated, service_role;
revoke all on function private.registrar_auditoria(uuid, text, text, uuid, jsonb)
  from public, anon, authenticated, service_role;
revoke all on function private.definir_papel(uuid, uuid, text)
  from public, anon, authenticated, service_role;
revoke all on function private.estabelecer_clinica_inicial(text, text, uuid, text)
  from public, anon, authenticated, service_role;
revoke all on function private.proteger_clinica()
  from public, anon, authenticated, service_role;
revoke all on function private.proteger_perfil()
  from public, anon, authenticated, service_role;
revoke all on function private.proteger_vinculo()
  from public, anon, authenticated, service_role;
revoke all on function private.bloquear_auditoria()
  from public, anon, authenticated, service_role;
revoke all on function public.definir_papel(uuid, uuid, text)
  from public, anon, authenticated, service_role;

grant execute on function private.usuario_esta_ativo() to authenticated;
grant execute on function private.clinicas_ativas_do_usuario() to authenticated;
grant execute on function private.papel_na_clinica(uuid) to authenticated;
grant execute on function private.eh_admin_da_clinica(uuid) to authenticated;
grant execute on function private.definir_papel(uuid, uuid, text) to authenticated;
grant execute on function private.proteger_clinica() to authenticated;
grant execute on function private.proteger_perfil() to authenticated;
grant execute on function public.definir_papel(uuid, uuid, text) to authenticated;

do $$
declare
  v_tabelas integer;
  v_rls integer;
  v_politicas integer;
  v_gatilhos integer;
  v_permissoes integer;
  v_anon integer;
  v_usuarios integer;
begin
  select count(*) into v_tabelas
  from pg_catalog.pg_class c
  join pg_catalog.pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public'
    and c.relkind = 'r'
    and c.relname in (
      'clinicas', 'usuarios_perfis', 'clinica_usuarios',
      'papeis_permissoes', 'auditoria_eventos'
    );

  select count(*) into v_rls
  from pg_catalog.pg_class c
  join pg_catalog.pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public'
    and c.relkind = 'r'
    and c.relrowsecurity
    and c.relforcerowsecurity
    and c.relname in (
      'clinicas', 'usuarios_perfis', 'clinica_usuarios',
      'papeis_permissoes', 'auditoria_eventos'
    );

  select count(*) into v_politicas
  from pg_catalog.pg_policy pol
  join pg_catalog.pg_class c on c.oid = pol.polrelid
  join pg_catalog.pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public'
    and pol.polname in (
      'clinicas_select_vinculo',
      'clinicas_update_admin',
      'perfis_select_proprio_ou_colega',
      'perfis_update_proprio_nome',
      'membros_select_da_clinica',
      'permissoes_select_catalogo',
      'auditoria_select_admin_ou_propria'
    );

  select count(*) into v_gatilhos
  from pg_catalog.pg_trigger t
  join pg_catalog.pg_class c on c.oid = t.tgrelid
  join pg_catalog.pg_namespace n on n.oid = c.relnamespace
  where not t.tgisinternal
    and n.nspname = 'public'
    and t.tgname in (
      'clinicas_proteger',
      'perfis_proteger',
      'vinculos_proteger',
      'auditoria_bloquear'
    );

  select count(*) into v_permissoes from public.papeis_permissoes;

  select count(*) into v_anon
  from information_schema.role_table_grants
  where grantee = 'anon'
    and table_schema = 'public'
    and table_name in (
      'clinicas', 'usuarios_perfis', 'clinica_usuarios',
      'papeis_permissoes', 'auditoria_eventos'
    );

  select count(*) into v_usuarios from auth.users;

  if v_tabelas <> 5 then
    raise exception 'tabelas criadas: %', v_tabelas;
  end if;
  if v_rls <> 5 then
    raise exception 'tabelas com rls forcado: %', v_rls;
  end if;
  if v_politicas <> 7 then
    raise exception 'politicas criadas: %', v_politicas;
  end if;
  if v_gatilhos <> 4 then
    raise exception 'gatilhos criados: %', v_gatilhos;
  end if;
  if v_permissoes <> 10 then
    raise exception 'permissoes no catalogo: %', v_permissoes;
  end if;
  if v_anon <> 0 then
    raise exception 'anon recebeu privilegio de tabela';
  end if;
  if v_usuarios::text is distinct from current_setting('bloco026.usuarios_antes', true) then
    raise exception 'a quantidade de usuarios de auth mudou';
  end if;
  if to_regprocedure('auth.uid()') is null then
    raise exception 'auth.uid ausente depois da migration';
  end if;
end
$$;

commit;
