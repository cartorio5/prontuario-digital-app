-- Fase 3, bloco 4. Odontograma e mapa facial fictícios.
-- Projeto autorizado: bxqgbsunyphlfbcmmrki.
-- Esquema visual apenas: não diagnostica, não indica dose, produto ou aplicação.
-- Não cria foto, termo, assinatura nem bucket.

do $$
begin
  if current_user in ('anon', 'authenticated', 'authenticator', 'service_role') then
    raise exception 'migration nao pode rodar com o papel do aplicativo';
  end if;

  if to_regclass('public.pacientes') is null or to_regclass('public.procedimentos') is null then
    raise exception 'o prontuario anterior ainda nao existe';
  end if;

  if to_regclass('public.odontograma_marcas') is not null
     or to_regclass('public.mapa_facial_notas') is not null then
    raise exception 'as tabelas do bloco 4 ja existem';
  end if;
end
$$;

create table public.odontograma_marcas (
  id uuid primary key default gen_random_uuid(),
  clinica_id uuid not null references public.clinicas (id) on delete restrict,
  paciente_id uuid not null references public.pacientes (id) on delete restrict,
  dente text not null,
  marca text not null,
  ficticio boolean not null default true,
  criado_por uuid not null references public.usuarios_perfis (id) on delete restrict,
  criado_em timestamptz not null default now(),
  constraint odontograma_somente_ficticio check (ficticio),
  constraint odontograma_dente_fdi check (
    dente in (
      '18', '17', '16', '15', '14', '13', '12', '11',
      '21', '22', '23', '24', '25', '26', '27', '28',
      '48', '47', '46', '45', '44', '43', '42', '41',
      '31', '32', '33', '34', '35', '36', '37', '38'
    )
  ),
  constraint odontograma_marca_valida check (marca in ('observado', 'restaurado')),
  constraint odontograma_dente_unico unique (clinica_id, paciente_id, dente)
);

create table public.mapa_facial_notas (
  id uuid primary key default gen_random_uuid(),
  clinica_id uuid not null references public.clinicas (id) on delete restrict,
  paciente_id uuid not null references public.pacientes (id) on delete restrict,
  regiao text not null,
  nota text not null,
  ficticio boolean not null default true,
  criado_por uuid not null references public.usuarios_perfis (id) on delete restrict,
  criado_em timestamptz not null default now(),
  constraint mapa_facial_somente_ficticio check (ficticio),
  constraint mapa_facial_regiao_valida check (
    regiao in (
      'Testa', 'Glabela', 'Região periorbital', 'Malar',
      'Sulco nasogeniano', 'Lábios', 'Mento', 'Mandíbula'
    )
  ),
  constraint mapa_facial_nota_limpa check (nota = btrim(nota) and char_length(nota) between 3 and 500)
);

create index odontograma_clinica_paciente_idx
  on public.odontograma_marcas (clinica_id, paciente_id, dente);
create index mapa_facial_clinica_paciente_idx
  on public.mapa_facial_notas (clinica_id, paciente_id, criado_em desc);

create or replace function private.proteger_esquema_visual()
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
    raise exception 'registro visual nao pode ser apagado';
  end if;

  if tg_op = 'UPDATE' then
    raise exception 'registro visual nao pode ser alterado';
  end if;

  select p.clinica_id, p.ficticio into v_clinica, v_ficticio
  from public.pacientes p
  where p.id = new.paciente_id;

  if v_clinica is null or v_clinica is distinct from new.clinica_id then
    raise exception 'registro visual fora da clinica do paciente';
  end if;

  if v_ficticio is distinct from true or new.ficticio is distinct from true then
    raise exception 'somente registro ficticio nesta etapa';
  end if;

  return new;
end;
$$;

create trigger odontograma_proteger
  before insert or update or delete on public.odontograma_marcas
  for each row
  execute function private.proteger_esquema_visual();

create trigger mapa_facial_proteger
  before insert or update or delete on public.mapa_facial_notas
  for each row
  execute function private.proteger_esquema_visual();

alter table public.odontograma_marcas enable row level security;
alter table public.mapa_facial_notas enable row level security;
alter table public.odontograma_marcas force row level security;
alter table public.mapa_facial_notas force row level security;

create policy odontograma_select_da_clinica
  on public.odontograma_marcas for select to authenticated
  using (
    clinica_id in (select private.clinicas_ativas_do_usuario())
    and private.tem_permissao(clinica_id, 'prontuario.ler')
  );

create policy mapa_facial_select_da_clinica
  on public.mapa_facial_notas for select to authenticated
  using (
    clinica_id in (select private.clinicas_ativas_do_usuario())
    and private.tem_permissao(clinica_id, 'prontuario.ler')
  );

create or replace function public.registrar_marca_odontograma(
  p_clinica_id uuid,
  p_paciente_id uuid,
  p_dente text,
  p_marca text,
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
    where p.id = p_paciente_id and p.clinica_id = p_clinica_id and p.ficticio
  ) then
    raise exception 'paciente fora da clinica';
  end if;

  if p_dente is null or p_dente not in (
      '18', '17', '16', '15', '14', '13', '12', '11',
      '21', '22', '23', '24', '25', '26', '27', '28',
      '48', '47', '46', '45', '44', '43', '42', '41',
      '31', '32', '33', '34', '35', '36', '37', '38'
  ) then
    raise exception 'dente invalido';
  end if;

  if p_marca is null or p_marca not in ('observado', 'restaurado') then
    raise exception 'marca invalida';
  end if;

  insert into public.odontograma_marcas (
    clinica_id, paciente_id, dente, marca, ficticio, criado_por
  ) values (
    p_clinica_id, p_paciente_id, p_dente, p_marca, true, (select auth.uid())
  )
  returning id into v_id;

  perform private.registrar_auditoria(
    p_clinica_id,
    'odontograma.marca_registrada',
    'odontograma_marcas',
    v_id,
    pg_catalog.jsonb_build_object('ficticio', true)
  );

  return v_id;
end;
$$;

create or replace function public.registrar_nota_mapa_facial(
  p_clinica_id uuid,
  p_paciente_id uuid,
  p_regiao text,
  p_nota text,
  p_ficticio boolean
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_nota text;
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

  if p_regiao is null or p_regiao not in (
      'Testa', 'Glabela', 'Região periorbital', 'Malar',
      'Sulco nasogeniano', 'Lábios', 'Mento', 'Mandíbula'
  ) then
    raise exception 'regiao invalida';
  end if;

  v_nota := pg_catalog.btrim(coalesce(p_nota, ''));
  if char_length(pg_catalog.regexp_replace(v_nota, '[^A-Za-zÀ-ÿ]', '', 'g')) < 3
     or char_length(v_nota) > 500 then
    raise exception 'nota invalida';
  end if;

  insert into public.mapa_facial_notas (
    clinica_id, paciente_id, regiao, nota, ficticio, criado_por
  ) values (
    p_clinica_id, p_paciente_id, p_regiao, v_nota, true, (select auth.uid())
  )
  returning id into v_id;

  perform private.registrar_auditoria(
    p_clinica_id,
    'mapa_facial.nota_registrada',
    'mapa_facial_notas',
    v_id,
    pg_catalog.jsonb_build_object('ficticio', true)
  );

  return v_id;
end;
$$;

revoke all on public.odontograma_marcas from public, anon, authenticated, service_role;
revoke all on public.mapa_facial_notas from public, anon, authenticated, service_role;

grant select (id, clinica_id, paciente_id, dente, marca, ficticio, criado_em)
  on public.odontograma_marcas to authenticated;
grant select (id, clinica_id, paciente_id, regiao, nota, ficticio, criado_em)
  on public.mapa_facial_notas to authenticated;

revoke all on function private.proteger_esquema_visual() from public, anon, authenticated, service_role;
revoke all on function public.registrar_marca_odontograma(uuid, uuid, text, text, boolean)
  from public, anon, authenticated, service_role;
revoke all on function public.registrar_nota_mapa_facial(uuid, uuid, text, text, boolean)
  from public, anon, authenticated, service_role;

grant execute on function public.registrar_marca_odontograma(uuid, uuid, text, text, boolean) to authenticated;
grant execute on function public.registrar_nota_mapa_facial(uuid, uuid, text, text, boolean) to authenticated;
