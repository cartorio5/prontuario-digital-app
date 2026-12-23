-- Fase 3, bloco 2. Anamnese, evolução e adendo fictícios.
-- Projeto autorizado: bxqgbsunyphlfbcmmrki.
-- Não cria foto, termo, assinatura nem bucket.
-- Correção entra só como adendo. O texto original permanece.

do $$
begin
  if current_user in ('anon', 'authenticated', 'authenticator', 'service_role') then
    raise exception 'migration nao pode rodar com o papel do aplicativo';
  end if;

  if to_regclass('public.pacientes') is null then
    raise exception 'o cadastro de paciente ainda nao existe';
  end if;

  if to_regclass('public.anamneses') is not null
     or to_regclass('public.evolucoes') is not null
     or to_regclass('public.adendos') is not null then
    raise exception 'as tabelas de prontuario ja existem';
  end if;
end
$$;

insert into public.papeis_permissoes (papel, permissao, descricao) values
  ('administrador', 'prontuario.ler', 'Ler prontuario da propria clinica'),
  ('administrador', 'prontuario.gravar', 'Gravar anamnese, evolucao e adendo ficticios'),
  ('profissional', 'prontuario.ler', 'Ler prontuario da propria clinica'),
  ('profissional', 'prontuario.gravar', 'Gravar anamnese, evolucao e adendo ficticios'),
  ('funcionario', 'prontuario.ler', 'Ler prontuario da propria clinica');

create or replace function private.texto_clinico(p_texto text, p_obrigatorio boolean)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_texto text;
begin
  v_texto := pg_catalog.btrim(coalesce(p_texto, ''));

  if v_texto = '' then
    if p_obrigatorio then
      raise exception 'texto clinico obrigatorio';
    end if;
    return '';
  end if;

  if char_length(v_texto) > 2000
     or char_length(pg_catalog.regexp_replace(v_texto, '[^A-Za-zÀ-ÿ]', '', 'g')) < 3 then
    raise exception 'texto clinico invalido';
  end if;

  return v_texto;
end;
$$;

create table public.anamneses (
  id uuid primary key default gen_random_uuid(),
  clinica_id uuid not null references public.clinicas (id) on delete restrict,
  paciente_id uuid not null references public.pacientes (id) on delete restrict,
  ficticio boolean not null default true,
  queixa text not null,
  historia_medica text not null default '',
  condicoes_sistemicas text not null default '',
  alergias text not null default '',
  medicamentos text not null default '',
  antecedentes text not null default '',
  habitos text not null default '',
  criado_por uuid not null references public.usuarios_perfis (id) on delete restrict,
  criado_em timestamptz not null default now(),
  constraint anamneses_somente_ficticio check (ficticio),
  constraint anamneses_um_por_paciente unique (paciente_id),
  constraint anamneses_queixa_limpa check (queixa = btrim(queixa) and char_length(queixa) between 3 and 2000)
);

create table public.evolucoes (
  id uuid primary key default gen_random_uuid(),
  clinica_id uuid not null references public.clinicas (id) on delete restrict,
  paciente_id uuid not null references public.pacientes (id) on delete restrict,
  ficticio boolean not null default true,
  subjetivo text not null,
  objetivo text not null,
  plano text not null,
  criado_por uuid not null references public.usuarios_perfis (id) on delete restrict,
  criado_em timestamptz not null default now(),
  constraint evolucoes_somente_ficticio check (ficticio),
  constraint evolucoes_textos_limpos check (
    subjetivo = btrim(subjetivo) and char_length(subjetivo) between 3 and 2000
    and objetivo = btrim(objetivo) and char_length(objetivo) between 3 and 2000
    and plano = btrim(plano) and char_length(plano) between 3 and 2000
  )
);

create table public.adendos (
  id uuid primary key default gen_random_uuid(),
  clinica_id uuid not null references public.clinicas (id) on delete restrict,
  paciente_id uuid not null references public.pacientes (id) on delete restrict,
  ficticio boolean not null default true,
  alvo_tipo text not null,
  alvo_id uuid not null,
  texto text not null,
  criado_por uuid not null references public.usuarios_perfis (id) on delete restrict,
  criado_em timestamptz not null default now(),
  constraint adendos_somente_ficticio check (ficticio),
  constraint adendos_alvo_valido check (alvo_tipo in ('anamnese', 'evolucao')),
  constraint adendos_texto_limpo check (texto = btrim(texto) and char_length(texto) between 3 and 2000)
);

create index anamneses_clinica_paciente_idx on public.anamneses (clinica_id, paciente_id);
create index evolucoes_clinica_paciente_idx on public.evolucoes (clinica_id, paciente_id, criado_em desc);
create index adendos_clinica_paciente_idx on public.adendos (clinica_id, paciente_id, criado_em desc);

create or replace function private.proteger_registro_clinico()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_clinica uuid;
  v_ficticio boolean;
begin
  if tg_op = 'DELETE' then
    raise exception 'registro clinico nao pode ser apagado';
  end if;

  if tg_op = 'UPDATE' then
    raise exception 'registro clinico nao pode ser alterado';
  end if;

  select p.clinica_id, p.ficticio into v_clinica, v_ficticio
  from public.pacientes p
  where p.id = new.paciente_id;

  if v_clinica is null or v_clinica is distinct from new.clinica_id then
    raise exception 'registro fora da clinica do paciente';
  end if;

  if v_ficticio is distinct from true or new.ficticio is distinct from true then
    raise exception 'somente registro ficticio nesta etapa';
  end if;

  return new;
end;
$$;

create or replace function private.proteger_adendo()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ok boolean;
begin
  if tg_op = 'DELETE' then
    raise exception 'adendo nao pode ser apagado';
  end if;

  if tg_op = 'UPDATE' then
    raise exception 'adendo nao pode ser alterado';
  end if;

  if new.alvo_tipo = 'anamnese' then
    select exists (
      select 1 from public.anamneses a
      where a.id = new.alvo_id
        and a.paciente_id = new.paciente_id
        and a.clinica_id = new.clinica_id
    ) into v_ok;
  elsif new.alvo_tipo = 'evolucao' then
    select exists (
      select 1 from public.evolucoes e
      where e.id = new.alvo_id
        and e.paciente_id = new.paciente_id
        and e.clinica_id = new.clinica_id
    ) into v_ok;
  else
    v_ok := false;
  end if;

  if not v_ok then
    raise exception 'adendo fora do registro original';
  end if;

  return new;
end;
$$;

create trigger anamneses_proteger
  before insert or update or delete on public.anamneses
  for each row
  execute function private.proteger_registro_clinico();

create trigger evolucoes_proteger
  before insert or update or delete on public.evolucoes
  for each row
  execute function private.proteger_registro_clinico();

create trigger adendos_proteger_base
  before insert or update or delete on public.adendos
  for each row
  execute function private.proteger_registro_clinico();

create trigger adendos_proteger_alvo
  before insert or update or delete on public.adendos
  for each row
  execute function private.proteger_adendo();

alter table public.anamneses enable row level security;
alter table public.evolucoes enable row level security;
alter table public.adendos enable row level security;
alter table public.anamneses force row level security;
alter table public.evolucoes force row level security;
alter table public.adendos force row level security;

create policy anamneses_select_da_clinica
  on public.anamneses
  for select
  to authenticated
  using (
    clinica_id in (select private.clinicas_ativas_do_usuario())
    and private.tem_permissao(clinica_id, 'prontuario.ler')
  );

create policy evolucoes_select_da_clinica
  on public.evolucoes
  for select
  to authenticated
  using (
    clinica_id in (select private.clinicas_ativas_do_usuario())
    and private.tem_permissao(clinica_id, 'prontuario.ler')
  );

create policy adendos_select_da_clinica
  on public.adendos
  for select
  to authenticated
  using (
    clinica_id in (select private.clinicas_ativas_do_usuario())
    and private.tem_permissao(clinica_id, 'prontuario.ler')
  );

create or replace function public.salvar_anamnese(
  p_clinica_id uuid,
  p_paciente_id uuid,
  p_queixa text,
  p_historia_medica text,
  p_condicoes_sistemicas text,
  p_alergias text,
  p_medicamentos text,
  p_antecedentes text,
  p_habitos text,
  p_ficticio boolean
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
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
    where p.id = p_paciente_id
      and p.clinica_id = p_clinica_id
      and p.ficticio
  ) then
    raise exception 'paciente fora da clinica';
  end if;

  if exists (select 1 from public.anamneses a where a.paciente_id = p_paciente_id) then
    raise exception 'anamnese ja registrada';
  end if;

  insert into public.anamneses (
    clinica_id, paciente_id, ficticio, queixa, historia_medica, condicoes_sistemicas,
    alergias, medicamentos, antecedentes, habitos, criado_por
  ) values (
    p_clinica_id,
    p_paciente_id,
    true,
    private.texto_clinico(p_queixa, true),
    private.texto_clinico(p_historia_medica, false),
    private.texto_clinico(p_condicoes_sistemicas, false),
    private.texto_clinico(p_alergias, false),
    private.texto_clinico(p_medicamentos, false),
    private.texto_clinico(p_antecedentes, false),
    private.texto_clinico(p_habitos, false),
    (select auth.uid())
  )
  returning id into v_id;

  perform private.registrar_auditoria(
    p_clinica_id,
    'anamnese.salva',
    'anamneses',
    v_id,
    pg_catalog.jsonb_build_object('ficticio', true)
  );

  return v_id;
end;
$$;

create or replace function public.registrar_evolucao(
  p_clinica_id uuid,
  p_paciente_id uuid,
  p_subjetivo text,
  p_objetivo text,
  p_plano text,
  p_ficticio boolean
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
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
    where p.id = p_paciente_id
      and p.clinica_id = p_clinica_id
      and p.ficticio
  ) then
    raise exception 'paciente fora da clinica';
  end if;

  insert into public.evolucoes (
    clinica_id, paciente_id, ficticio, subjetivo, objetivo, plano, criado_por
  ) values (
    p_clinica_id,
    p_paciente_id,
    true,
    private.texto_clinico(p_subjetivo, true),
    private.texto_clinico(p_objetivo, true),
    private.texto_clinico(p_plano, true),
    (select auth.uid())
  )
  returning id into v_id;

  perform private.registrar_auditoria(
    p_clinica_id,
    'evolucao.registrada',
    'evolucoes',
    v_id,
    pg_catalog.jsonb_build_object('ficticio', true)
  );

  return v_id;
end;
$$;

create or replace function public.registrar_adendo(
  p_clinica_id uuid,
  p_paciente_id uuid,
  p_alvo_tipo text,
  p_alvo_id uuid,
  p_texto text,
  p_ficticio boolean
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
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

  if p_alvo_tipo is null or p_alvo_tipo not in ('anamnese', 'evolucao') then
    raise exception 'alvo do adendo invalido';
  end if;

  insert into public.adendos (
    clinica_id, paciente_id, ficticio, alvo_tipo, alvo_id, texto, criado_por
  ) values (
    p_clinica_id,
    p_paciente_id,
    true,
    p_alvo_tipo,
    p_alvo_id,
    private.texto_clinico(p_texto, true),
    (select auth.uid())
  )
  returning id into v_id;

  perform private.registrar_auditoria(
    p_clinica_id,
    'adendo.registrado',
    'adendos',
    v_id,
    pg_catalog.jsonb_build_object('ficticio', true)
  );

  return v_id;
end;
$$;

revoke all on public.anamneses from public, anon, authenticated, service_role;
revoke all on public.evolucoes from public, anon, authenticated, service_role;
revoke all on public.adendos from public, anon, authenticated, service_role;

grant select (
  id, clinica_id, paciente_id, ficticio, queixa, historia_medica, condicoes_sistemicas,
  alergias, medicamentos, antecedentes, habitos, criado_em
) on public.anamneses to authenticated;

grant select (
  id, clinica_id, paciente_id, ficticio, subjetivo, objetivo, plano, criado_em
) on public.evolucoes to authenticated;

grant select (
  id, clinica_id, paciente_id, ficticio, alvo_tipo, alvo_id, texto, criado_em
) on public.adendos to authenticated;

revoke all on function private.texto_clinico(text, boolean)
  from public, anon, authenticated, service_role;
revoke all on function private.proteger_registro_clinico()
  from public, anon, authenticated, service_role;
revoke all on function private.proteger_adendo()
  from public, anon, authenticated, service_role;
revoke all on function public.salvar_anamnese(uuid, uuid, text, text, text, text, text, text, text, boolean)
  from public, anon, authenticated, service_role;
revoke all on function public.registrar_evolucao(uuid, uuid, text, text, text, boolean)
  from public, anon, authenticated, service_role;
revoke all on function public.registrar_adendo(uuid, uuid, text, uuid, text, boolean)
  from public, anon, authenticated, service_role;

grant execute on function public.salvar_anamnese(uuid, uuid, text, text, text, text, text, text, text, boolean) to authenticated;
grant execute on function public.registrar_evolucao(uuid, uuid, text, text, text, boolean) to authenticated;
grant execute on function public.registrar_adendo(uuid, uuid, text, uuid, text, boolean) to authenticated;
