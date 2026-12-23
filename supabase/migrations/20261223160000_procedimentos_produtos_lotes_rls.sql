-- Fase 3, bloco 3. Procedimentos, produtos e lotes fictícios.
-- Projeto autorizado: bxqgbsunyphlfbcmmrki.
-- Não cria foto, termo, assinatura nem bucket.

do $$
begin
  if current_user in ('anon', 'authenticated', 'authenticator', 'service_role') then
    raise exception 'migration nao pode rodar com o papel do aplicativo';
  end if;

  if to_regclass('public.pacientes') is null or to_regclass('public.anamneses') is null then
    raise exception 'o prontuario anterior ainda nao existe';
  end if;

  if to_regclass('public.produtos') is not null
     or to_regclass('public.lotes') is not null
     or to_regclass('public.procedimentos') is not null then
    raise exception 'as tabelas de procedimento ja existem';
  end if;
end
$$;

insert into public.papeis_permissoes (papel, permissao, descricao) values
  ('administrador', 'materiais.ler', 'Ler produtos e lotes da propria clinica'),
  ('administrador', 'materiais.gravar', 'Cadastrar produto e lote ficticios'),
  ('profissional', 'materiais.ler', 'Ler produtos e lotes da propria clinica'),
  ('profissional', 'materiais.gravar', 'Cadastrar produto e lote ficticios'),
  ('funcionario', 'materiais.ler', 'Ler produtos e lotes da propria clinica');

create table public.produtos (
  id uuid primary key default gen_random_uuid(),
  clinica_id uuid not null references public.clinicas (id) on delete restrict,
  nome text not null,
  ficticio boolean not null default true,
  criado_por uuid not null references public.usuarios_perfis (id) on delete restrict,
  criado_em timestamptz not null default now(),
  constraint produtos_somente_ficticio check (ficticio),
  constraint produtos_nome_limpo check (nome = btrim(nome) and char_length(nome) between 3 and 160),
  constraint produtos_nome_unico unique (clinica_id, nome)
);

create table public.lotes (
  id uuid primary key default gen_random_uuid(),
  clinica_id uuid not null references public.clinicas (id) on delete restrict,
  produto_id uuid not null references public.produtos (id) on delete restrict,
  codigo text not null,
  validade date not null,
  quantidade numeric(10, 2) not null,
  ficticio boolean not null default true,
  criado_por uuid not null references public.usuarios_perfis (id) on delete restrict,
  criado_em timestamptz not null default now(),
  constraint lotes_somente_ficticio check (ficticio),
  constraint lotes_codigo_limpo check (codigo = btrim(codigo) and char_length(codigo) between 2 and 40),
  constraint lotes_quantidade_positiva check (quantidade > 0),
  constraint lotes_codigo_unico unique (clinica_id, codigo)
);

create table public.procedimentos (
  id uuid primary key default gen_random_uuid(),
  clinica_id uuid not null references public.clinicas (id) on delete restrict,
  paciente_id uuid not null references public.pacientes (id) on delete restrict,
  nome text not null,
  estado text not null default 'registrado',
  lote_id uuid references public.lotes (id) on delete restrict,
  quantidade numeric(10, 2),
  ficticio boolean not null default true,
  criado_por uuid not null references public.usuarios_perfis (id) on delete restrict,
  criado_em timestamptz not null default now(),
  constraint procedimentos_somente_ficticio check (ficticio),
  constraint procedimentos_nome_limpo check (nome = btrim(nome) and char_length(nome) between 3 and 160),
  constraint procedimentos_estado_valido check (estado = 'registrado'),
  constraint procedimentos_quantidade_lote check (
    (lote_id is null and quantidade is null)
    or (lote_id is not null and quantidade is not null and quantidade > 0)
  )
);

create index produtos_clinica_nome_idx on public.produtos (clinica_id, nome);
create index lotes_clinica_produto_idx on public.lotes (clinica_id, produto_id);
create index procedimentos_clinica_paciente_idx on public.procedimentos (clinica_id, paciente_id, criado_em desc);

create or replace function private.proteger_material()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_clinica uuid;
begin
  if tg_op = 'DELETE' then
    raise exception 'material nao pode ser apagado';
  end if;

  if tg_op = 'UPDATE' then
    raise exception 'material nao pode ser alterado';
  end if;

  if tg_table_name = 'lotes' then
    select p.clinica_id into v_clinica
    from public.produtos p
    where p.id = new.produto_id;

    if v_clinica is null or v_clinica is distinct from new.clinica_id then
      raise exception 'lote fora da clinica do produto';
    end if;
  end if;

  if new.ficticio is distinct from true then
    raise exception 'somente registro ficticio nesta etapa';
  end if;

  return new;
end;
$$;

create or replace function private.proteger_procedimento()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_clinica uuid;
  v_ficticio boolean;
  v_lote_clinica uuid;
begin
  if tg_op = 'DELETE' then
    raise exception 'procedimento nao pode ser apagado';
  end if;

  if tg_op = 'UPDATE' then
    raise exception 'procedimento nao pode ser alterado';
  end if;

  select p.clinica_id, p.ficticio into v_clinica, v_ficticio
  from public.pacientes p
  where p.id = new.paciente_id;

  if v_clinica is null or v_clinica is distinct from new.clinica_id then
    raise exception 'procedimento fora da clinica do paciente';
  end if;

  if v_ficticio is distinct from true or new.ficticio is distinct from true then
    raise exception 'somente registro ficticio nesta etapa';
  end if;

  if new.lote_id is not null then
    select l.clinica_id into v_lote_clinica
    from public.lotes l
    where l.id = new.lote_id;

    if v_lote_clinica is distinct from new.clinica_id then
      raise exception 'lote fora da clinica';
    end if;
  end if;

  return new;
end;
$$;

create trigger produtos_proteger
  before insert or update or delete on public.produtos
  for each row
  execute function private.proteger_material();

create trigger lotes_proteger
  before insert or update or delete on public.lotes
  for each row
  execute function private.proteger_material();

create trigger procedimentos_proteger
  before insert or update or delete on public.procedimentos
  for each row
  execute function private.proteger_procedimento();

alter table public.produtos enable row level security;
alter table public.lotes enable row level security;
alter table public.procedimentos enable row level security;
alter table public.produtos force row level security;
alter table public.lotes force row level security;
alter table public.procedimentos force row level security;

create policy produtos_select_da_clinica
  on public.produtos for select to authenticated
  using (
    clinica_id in (select private.clinicas_ativas_do_usuario())
    and private.tem_permissao(clinica_id, 'materiais.ler')
  );

create policy lotes_select_da_clinica
  on public.lotes for select to authenticated
  using (
    clinica_id in (select private.clinicas_ativas_do_usuario())
    and private.tem_permissao(clinica_id, 'materiais.ler')
  );

create policy procedimentos_select_da_clinica
  on public.procedimentos for select to authenticated
  using (
    clinica_id in (select private.clinicas_ativas_do_usuario())
    and private.tem_permissao(clinica_id, 'prontuario.ler')
  );

create or replace function public.cadastrar_lote(
  p_clinica_id uuid,
  p_produto_nome text,
  p_codigo text,
  p_validade date,
  p_quantidade numeric,
  p_ficticio boolean
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_produto_id uuid;
  v_lote_id uuid;
  v_nome text;
  v_codigo text;
begin
  if (select auth.uid()) is null or not private.usuario_esta_ativo() then
    raise exception 'sessao invalida';
  end if;

  if p_clinica_id is null
     or p_clinica_id not in (select private.clinicas_ativas_do_usuario())
     or not private.tem_permissao(p_clinica_id, 'materiais.gravar') then
    raise exception 'clinica fora do vinculo';
  end if;

  if p_ficticio is distinct from true then
    raise exception 'somente registro ficticio nesta etapa';
  end if;

  v_nome := pg_catalog.btrim(coalesce(p_produto_nome, ''));
  v_codigo := pg_catalog.btrim(coalesce(p_codigo, ''));

  if char_length(pg_catalog.regexp_replace(v_nome, '[^A-Za-zÀ-ÿ]', '', 'g')) < 3
     or char_length(v_nome) > 160 then
    raise exception 'nome do produto invalido';
  end if;

  if char_length(v_codigo) < 2 or char_length(v_codigo) > 40 then
    raise exception 'codigo do lote invalido';
  end if;

  if p_validade is null or p_quantidade is null or p_quantidade <= 0 then
    raise exception 'lote invalido';
  end if;

  select id into v_produto_id
  from public.produtos
  where clinica_id = p_clinica_id and nome = v_nome;

  if v_produto_id is null then
    insert into public.produtos (clinica_id, nome, ficticio, criado_por)
    values (p_clinica_id, v_nome, true, (select auth.uid()))
    returning id into v_produto_id;
  end if;

  insert into public.lotes (clinica_id, produto_id, codigo, validade, quantidade, ficticio, criado_por)
  values (p_clinica_id, v_produto_id, v_codigo, p_validade, p_quantidade, true, (select auth.uid()))
  returning id into v_lote_id;

  perform private.registrar_auditoria(
    p_clinica_id,
    'lote.cadastrado',
    'lotes',
    v_lote_id,
    pg_catalog.jsonb_build_object('ficticio', true)
  );

  return v_lote_id;
end;
$$;

create or replace function public.registrar_procedimento(
  p_clinica_id uuid,
  p_paciente_id uuid,
  p_nome text,
  p_lote_id uuid,
  p_quantidade numeric,
  p_ficticio boolean
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_nome text;
begin
  if (select auth.uid()) is null or not private.usuario_esta_ativo() then
    raise exception 'sessao invalida';
  end if;

  if p_clinica_id is null
     or p_clinica_id not in (select private.clinicas_ativas_do_usuario())
     or not private.tem_permissao(p_clinica_id, 'prontuario.gravar') then
    raise exception 'clinica fora do vinculo';
  end if;

  if p_ficticio is distinct from true then
    raise exception 'somente registro ficticio nesta etapa';
  end if;

  if not exists (
    select 1 from public.pacientes p
    where p.id = p_paciente_id and p.clinica_id = p_clinica_id and p.ficticio
  ) then
    raise exception 'paciente fora da clinica';
  end if;

  v_nome := pg_catalog.btrim(coalesce(p_nome, ''));
  if char_length(pg_catalog.regexp_replace(v_nome, '[^A-Za-zÀ-ÿ]', '', 'g')) < 3
     or char_length(v_nome) > 160 then
    raise exception 'nome do procedimento invalido';
  end if;

  if p_lote_id is not null and (p_quantidade is null or p_quantidade <= 0) then
    raise exception 'quantidade do lote invalida';
  end if;

  insert into public.procedimentos (
    clinica_id, paciente_id, nome, estado, lote_id, quantidade, ficticio, criado_por
  ) values (
    p_clinica_id,
    p_paciente_id,
    v_nome,
    'registrado',
    p_lote_id,
    case when p_lote_id is null then null else p_quantidade end,
    true,
    (select auth.uid())
  )
  returning id into v_id;

  perform private.registrar_auditoria(
    p_clinica_id,
    'procedimento.registrado',
    'procedimentos',
    v_id,
    pg_catalog.jsonb_build_object('ficticio', true)
  );

  return v_id;
end;
$$;

revoke all on public.produtos from public, anon, authenticated, service_role;
revoke all on public.lotes from public, anon, authenticated, service_role;
revoke all on public.procedimentos from public, anon, authenticated, service_role;

grant select (id, clinica_id, nome, ficticio, criado_em) on public.produtos to authenticated;
grant select (id, clinica_id, produto_id, codigo, validade, quantidade, ficticio, criado_em) on public.lotes to authenticated;
grant select (id, clinica_id, paciente_id, nome, estado, lote_id, quantidade, ficticio, criado_em)
  on public.procedimentos to authenticated;

revoke all on function private.proteger_material() from public, anon, authenticated, service_role;
revoke all on function private.proteger_procedimento() from public, anon, authenticated, service_role;
revoke all on function public.cadastrar_lote(uuid, text, text, date, numeric, boolean)
  from public, anon, authenticated, service_role;
revoke all on function public.registrar_procedimento(uuid, uuid, text, uuid, numeric, boolean)
  from public, anon, authenticated, service_role;

grant execute on function public.cadastrar_lote(uuid, text, text, date, numeric, boolean) to authenticated;
grant execute on function public.registrar_procedimento(uuid, uuid, text, uuid, numeric, boolean) to authenticated;
