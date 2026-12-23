-- Fase 3, bloco 1. Cadastro fictício de paciente e responsável legal.
-- Projeto autorizado: bxqgbsunyphlfbcmmrki.
-- Não cria foto, anamnese, termo, assinatura nem bucket.
-- Esta etapa aceita somente registro marcado como fictício.

do $$
begin
  if current_user in ('anon', 'authenticated', 'authenticator', 'service_role') then
    raise exception 'migration nao pode rodar com o papel do aplicativo';
  end if;

  if to_regclass('public.clinicas') is null or to_regclass('public.clinica_usuarios') is null then
    raise exception 'a fundacao de identidade ainda nao existe';
  end if;

  if to_regclass('public.pacientes') is not null or to_regclass('public.responsaveis_legais') is not null then
    raise exception 'as tabelas de paciente ja existem';
  end if;
end
$$;

insert into public.papeis_permissoes (papel, permissao, descricao) values
  ('administrador', 'pacientes.ler', 'Ler pacientes da propria clinica'),
  ('administrador', 'pacientes.cadastrar', 'Cadastrar paciente ficticio na propria clinica'),
  ('profissional', 'pacientes.ler', 'Ler pacientes da propria clinica'),
  ('profissional', 'pacientes.cadastrar', 'Cadastrar paciente ficticio na propria clinica'),
  ('funcionario', 'pacientes.ler', 'Ler pacientes da propria clinica'),
  ('funcionario', 'pacientes.cadastrar', 'Cadastrar paciente ficticio na propria clinica');

create table public.pacientes (
  id uuid primary key default gen_random_uuid(),
  clinica_id uuid not null references public.clinicas (id) on delete restrict,
  nome text not null,
  ficticio boolean not null default true,
  criado_por uuid not null references public.usuarios_perfis (id) on delete restrict,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint pacientes_nome_limpo check (
    nome = btrim(nome)
    and char_length(nome) between 3 and 160
  ),
  constraint pacientes_somente_ficticio check (ficticio)
);

create table public.responsaveis_legais (
  id uuid primary key default gen_random_uuid(),
  clinica_id uuid not null references public.clinicas (id) on delete restrict,
  paciente_id uuid not null references public.pacientes (id) on delete restrict,
  nome text not null,
  vinculo text not null,
  criado_em timestamptz not null default now(),
  constraint responsaveis_nome_limpo check (
    nome = btrim(nome)
    and char_length(nome) between 3 and 160
  ),
  constraint responsaveis_vinculo_valido check (
    vinculo in ('mãe', 'pai', 'responsável legal')
  ),
  constraint responsaveis_um_por_paciente unique (paciente_id)
);

create index pacientes_clinica_nome_idx
  on public.pacientes (clinica_id, nome);

create index responsaveis_clinica_paciente_idx
  on public.responsaveis_legais (clinica_id, paciente_id);

create or replace function private.tem_permissao(p_clinica_id uuid, p_permissao text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.clinica_usuarios cu
    join public.papeis_permissoes pp on pp.papel = cu.papel
    where cu.clinica_id = p_clinica_id
      and cu.usuario_id = (select auth.uid())
      and cu.ativo
      and pp.permissao = p_permissao
      and private.papel_na_clinica(p_clinica_id) is not null
  );
$$;

create or replace function private.nome_tem_tres_letras(p_nome text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select char_length(pg_catalog.regexp_replace(pg_catalog.btrim(coalesce(p_nome, '')), '[^A-Za-zÀ-ÿ]', '', 'g')) >= 3;
$$;

create or replace function private.proteger_paciente()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    raise exception 'paciente nao pode ser apagado';
  end if;

  if tg_op = 'UPDATE' and (
    new.id is distinct from old.id
    or new.clinica_id is distinct from old.clinica_id
    or new.criado_por is distinct from old.criado_por
    or new.criado_em is distinct from old.criado_em
    or new.ficticio is distinct from old.ficticio
  ) then
    raise exception 'campo protegido do paciente';
  end if;

  if tg_op = 'UPDATE' then
    new.atualizado_em := pg_catalog.now();
  end if;

  return new;
end;
$$;

create or replace function private.proteger_responsavel()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_clinica uuid;
begin
  if tg_op = 'DELETE' then
    raise exception 'responsavel nao pode ser apagado';
  end if;

  select p.clinica_id into v_clinica
  from public.pacientes p
  where p.id = new.paciente_id;

  if v_clinica is null or v_clinica is distinct from new.clinica_id then
    raise exception 'responsavel fora da clinica do paciente';
  end if;

  if tg_op = 'UPDATE' and (
    new.id is distinct from old.id
    or new.clinica_id is distinct from old.clinica_id
    or new.paciente_id is distinct from old.paciente_id
    or new.criado_em is distinct from old.criado_em
  ) then
    raise exception 'campo protegido do responsavel';
  end if;

  return new;
end;
$$;

create trigger pacientes_proteger
  before insert or update or delete on public.pacientes
  for each row
  execute function private.proteger_paciente();

create trigger responsaveis_proteger
  before insert or update or delete on public.responsaveis_legais
  for each row
  execute function private.proteger_responsavel();

alter table public.pacientes enable row level security;
alter table public.responsaveis_legais enable row level security;
alter table public.pacientes force row level security;
alter table public.responsaveis_legais force row level security;

create policy pacientes_select_da_clinica
  on public.pacientes
  for select
  to authenticated
  using (
    clinica_id in (select private.clinicas_ativas_do_usuario())
    and private.tem_permissao(clinica_id, 'pacientes.ler')
  );

create policy responsaveis_select_da_clinica
  on public.responsaveis_legais
  for select
  to authenticated
  using (
    clinica_id in (select private.clinicas_ativas_do_usuario())
    and private.tem_permissao(clinica_id, 'pacientes.ler')
  );

create or replace function public.cadastrar_paciente(
  p_clinica_id uuid,
  p_nome text,
  p_responsavel_nome text,
  p_vinculo text,
  p_ficticio boolean
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_paciente_id uuid;
  v_nome text;
  v_responsavel text;
begin
  if (select auth.uid()) is null or not private.usuario_esta_ativo() then
    raise exception 'sessao invalida';
  end if;

  if p_clinica_id is null
     or p_clinica_id not in (select private.clinicas_ativas_do_usuario())
     or not private.tem_permissao(p_clinica_id, 'pacientes.cadastrar') then
    raise exception 'clinica fora do vinculo';
  end if;

  if p_ficticio is distinct from true then
    raise exception 'somente registro ficticio nesta etapa';
  end if;

  v_nome := pg_catalog.btrim(coalesce(p_nome, ''));
  v_responsavel := pg_catalog.btrim(coalesce(p_responsavel_nome, ''));

  if not private.nome_tem_tres_letras(v_nome) or char_length(v_nome) > 160 then
    raise exception 'nome do paciente invalido';
  end if;

  if not private.nome_tem_tres_letras(v_responsavel) or char_length(v_responsavel) > 160 then
    raise exception 'nome do responsavel invalido';
  end if;

  if p_vinculo is null or p_vinculo not in ('mãe', 'pai', 'responsável legal') then
    raise exception 'vinculo do responsavel invalido';
  end if;

  insert into public.pacientes (clinica_id, nome, ficticio, criado_por)
  values (p_clinica_id, v_nome, true, (select auth.uid()))
  returning id into v_paciente_id;

  insert into public.responsaveis_legais (clinica_id, paciente_id, nome, vinculo)
  values (p_clinica_id, v_paciente_id, v_responsavel, p_vinculo);

  perform private.registrar_auditoria(
    p_clinica_id,
    'paciente.cadastrado',
    'pacientes',
    v_paciente_id,
    pg_catalog.jsonb_build_object('ficticio', true)
  );

  return v_paciente_id;
end;
$$;

revoke all on public.pacientes from public, anon, authenticated, service_role;
revoke all on public.responsaveis_legais from public, anon, authenticated, service_role;

grant select (id, clinica_id, nome, ficticio, criado_em)
  on public.pacientes to authenticated;
grant select (id, clinica_id, paciente_id, nome, vinculo)
  on public.responsaveis_legais to authenticated;

revoke all on function private.tem_permissao(uuid, text)
  from public, anon, authenticated, service_role;
revoke all on function private.nome_tem_tres_letras(text)
  from public, anon, authenticated, service_role;
revoke all on function private.proteger_paciente()
  from public, anon, authenticated, service_role;
revoke all on function private.proteger_responsavel()
  from public, anon, authenticated, service_role;
revoke all on function public.cadastrar_paciente(uuid, text, text, text, boolean)
  from public, anon, authenticated, service_role;

grant execute on function private.tem_permissao(uuid, text) to authenticated;
grant execute on function private.proteger_paciente() to authenticated;
grant execute on function private.proteger_responsavel() to authenticated;
grant execute on function public.cadastrar_paciente(uuid, text, text, text, boolean) to authenticated;
