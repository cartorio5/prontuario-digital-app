# Proposta do Bloco 02 — Supabase e segurança inicial

Estado: **proposta histórica**. O rascunho abaixo não foi executado. A migration revisada `20261214180000_fundacao_multiclinica_rls.sql` foi aplicada em 15/12/2026 no projeto `bxqgbsunyphlfbcmmrki`; o histórico do runner ainda não foi regularizado. Não execute o SQL solto deste arquivo: a migration acrescenta travas que este rascunho não tem.

Este arquivo não é uma migration. Nenhum comando abaixo foi aplicado.

O banco, quando for criado com aprovação, é exclusivo do Prontuário Digital. Ele não reutiliza projeto, organização, URL, chave nem tabela de outro sistema.

## Arquitetura

- Região pretendida: `sa-east-1` (São Paulo), confirmada no momento da criação.
- Auth: e-mail e senha do Supabase Auth. A senha fica em `auth.users`, nunca neste esquema.
- Postgres com RLS forçado na primeira tabela.
- Toda linha de negócio carrega `clinica_id`, exceto o perfil global e o catálogo de permissões.
- Papéis: `administrador`, `profissional`, `funcionario`. O papel vive só em `clinica_usuarios`.
- `papeis_permissoes` é catálogo fixo. O aplicativo não grava nele.
- Storage privado fica para um bloco posterior. Nenhum bucket nasce agora.
- `service_role` não entra no aplicativo. Funções com `security definer` rodam no banco e registram o ator com `auth.uid()`.

## SQL proposto

```sql
-- Proposta não aplicada. Revisar e aprovar antes de qualquer migration.

create schema if not exists private;

revoke all on schema private from public;
grant usage on schema private to authenticated;

create table public.clinicas (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(btrim(nome)) between 2 and 160),
  documento text,
  ativa boolean not null default true,
  criada_em timestamptz not null default now(),
  atualizada_em timestamptz not null default now(),
  constraint clinicas_documento_unico unique (documento)
);

create table public.usuarios_perfis (
  id uuid primary key references auth.users (id) on delete restrict,
  nome_exibicao text not null check (char_length(btrim(nome_exibicao)) between 2 and 160),
  ativo boolean not null default true,
  desativado_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint usuarios_perfis_desativacao_coerente check (
    (ativo and desativado_em is null) or (not ativo and desativado_em is not null)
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
  descricao text not null,
  primary key (papel, permissao)
);

create table public.auditoria_eventos (
  id uuid primary key default gen_random_uuid(),
  clinica_id uuid references public.clinicas (id) on delete restrict,
  ator_id uuid references public.usuarios_perfis (id) on delete restrict,
  acao text not null check (char_length(acao) between 3 and 80),
  entidade text not null check (char_length(entidade) between 3 and 80),
  entidade_id uuid,
  ocorrido_em timestamptz not null default now(),
  detalhes jsonb not null default '{}'::jsonb,
  constraint auditoria_eventos_sem_atualizacao check (ocorrido_em <= now() + interval '5 minutes')
);

create index clinica_usuarios_usuario_ativo_idx
  on public.clinica_usuarios (usuario_id)
  where ativo;

create index clinica_usuarios_clinica_ativa_idx
  on public.clinica_usuarios (clinica_id)
  where ativo;

create index auditoria_eventos_clinica_ocorrido_idx
  on public.auditoria_eventos (clinica_id, ocorrido_em desc);

create index auditoria_eventos_ator_idx
  on public.auditoria_eventos (ator_id, ocorrido_em desc);

insert into public.papeis_permissoes (papel, permissao, descricao) values
  ('administrador', 'clinica.ler', 'Ler a clínica do próprio vínculo'),
  ('administrador', 'clinica.atualizar', 'Atualizar dados cadastrais da própria clínica'),
  ('administrador', 'membros.ler', 'Listar membros da própria clínica'),
  ('administrador', 'membros.definir_papel', 'Alterar o papel de outro membro da própria clínica'),
  ('administrador', 'membros.desativar', 'Desativar o vínculo de outro membro da própria clínica'),
  ('administrador', 'auditoria.ler', 'Ler a auditoria da própria clínica'),
  ('profissional', 'clinica.ler', 'Ler a clínica do próprio vínculo'),
  ('profissional', 'membros.ler', 'Listar membros da própria clínica'),
  ('funcionario', 'clinica.ler', 'Ler a clínica do próprio vínculo'),
  ('funcionario', 'membros.ler', 'Listar membros da própria clínica');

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
  where cu.usuario_id = (select auth.uid())
    and cu.ativo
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
  where cu.clinica_id = p_clinica_id
    and cu.usuario_id = (select auth.uid())
    and cu.ativo
    and private.usuario_esta_ativo();
$$;

create or replace function private.eh_admin_da_clinica(p_clinica_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.papel_na_clinica(p_clinica_id) = 'administrador';
$$;

revoke all on function private.usuario_esta_ativo() from public;
revoke all on function private.clinicas_ativas_do_usuario() from public;
revoke all on function private.papel_na_clinica(uuid) from public;
revoke all on function private.eh_admin_da_clinica(uuid) from public;
grant execute on function private.usuario_esta_ativo() to authenticated;
grant execute on function private.clinicas_ativas_do_usuario() to authenticated;
grant execute on function private.papel_na_clinica(uuid) to authenticated;
grant execute on function private.eh_admin_da_clinica(uuid) to authenticated;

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
  if not private.usuario_esta_ativo() then
    raise exception 'usuario inativo';
  end if;

  if p_clinica_id is not null
     and p_clinica_id not in (select private.clinicas_ativas_do_usuario()) then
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

revoke all on function private.registrar_auditoria(uuid, text, text, uuid, jsonb) from public;
grant execute on function private.registrar_auditoria(uuid, text, text, uuid, jsonb) to authenticated;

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
  v_admins integer;
begin
  if (select auth.uid()) is null or not private.usuario_esta_ativo() then
    raise exception 'sessao invalida';
  end if;

  if p_usuario_id = (select auth.uid()) then
    raise exception 'o proprio papel nao pode ser alterado';
  end if;

  if p_papel not in ('administrador', 'profissional', 'funcionario') then
    raise exception 'papel invalido';
  end if;

  if not private.eh_admin_da_clinica(p_clinica_id) then
    raise exception 'apenas administrador da clinica';
  end if;

  if not exists (
    select 1
    from public.clinica_usuarios cu
    where cu.clinica_id = p_clinica_id
      and cu.usuario_id = p_usuario_id
  ) then
    raise exception 'vinculo inexistente';
  end if;

  select count(*) into v_admins
  from public.clinica_usuarios cu
  where cu.clinica_id = p_clinica_id
    and cu.papel = 'administrador'
    and cu.ativo
    and cu.usuario_id <> p_usuario_id;

  if v_admins < 1 and p_papel <> 'administrador' then
    raise exception 'a clinica precisa manter um administrador ativo';
  end if;

  update public.clinica_usuarios
  set papel = p_papel,
      concedido_por = (select auth.uid()),
      atualizado_em = now()
  where clinica_id = p_clinica_id
    and usuario_id = p_usuario_id;

  perform private.registrar_auditoria(
    p_clinica_id,
    'membro.papel_definido',
    'clinica_usuarios',
    p_usuario_id,
    jsonb_build_object('papel', p_papel)
  );
end;
$$;

revoke all on function private.definir_papel(uuid, uuid, text) from public;
grant execute on function private.definir_papel(uuid, uuid, text) to authenticated;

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
  using (
    id in (select private.clinicas_ativas_do_usuario())
  );

create policy clinicas_update_admin
  on public.clinicas
  for update
  to authenticated
  using (private.eh_admin_da_clinica(id) and ativa)
  with check (private.eh_admin_da_clinica(id));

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
  with check (
    id = (select auth.uid())
    and ativo = (
      select up.ativo from public.usuarios_perfis up where up.id = (select auth.uid())
    )
  );

create policy membros_select_da_clinica
  on public.clinica_usuarios
  for select
  to authenticated
  using (
    clinica_id in (select private.clinicas_ativas_do_usuario())
  );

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
    (
      private.eh_admin_da_clinica(clinica_id)
    )
    or (
      ator_id = (select auth.uid())
      and (
        clinica_id is null
        or clinica_id in (select private.clinicas_ativas_do_usuario())
      )
    )
  );

revoke all on public.clinicas from anon, authenticated;
revoke all on public.usuarios_perfis from anon, authenticated;
revoke all on public.clinica_usuarios from anon, authenticated;
revoke all on public.papeis_permissoes from anon, authenticated;
revoke all on public.auditoria_eventos from anon, authenticated;

grant select, update on public.clinicas to authenticated;
grant select, update on public.usuarios_perfis to authenticated;
grant select on public.clinica_usuarios to authenticated;
grant select on public.papeis_permissoes to authenticated;
grant select on public.auditoria_eventos to authenticated;
```

Não há policy de `INSERT`, `UPDATE` ou `DELETE` para `clinica_usuarios`, `papeis_permissoes` e `auditoria_eventos` no cliente. Criar clínica, convite e desativação entram por funções revisadas no mesmo padrão de `definir_papel`, depois de aprovadas. O cliente não escolhe `ator_id`.

## Matriz de permissões

| Ação | Administrador | Profissional | Funcionário | Sem sessão | Outra clínica |
| --- | --- | --- | --- | --- | --- |
| Ler a própria clínica | sim | sim | sim | não | não |
| Atualizar a própria clínica | sim | não | não | não | não |
| Ler membros da própria clínica | sim | sim | sim | não | não |
| Alterar papel de outro membro | sim | não | não | não | não |
| Alterar o próprio papel | não | não | não | não | não |
| Ler auditoria da clínica | sim | não | não | não | não |
| Ler a própria auditoria | sim | sim | sim | não | não |
| Gravar no catálogo de permissões | não | não | não | não | não |
| Inserir auditoria escolhendo o ator | não | não | não | não | não |

## Autenticação planejada

O cliente futuro usa a chave publicável e a URL do projeto. A sessão nativa fica no armazenamento seguro do aparelho. Recuperação de senha usa o fluxo do Auth. Logout encerra a sessão local e a remota. Usuário com perfil inativo ou sem vínculo ativo é desconectado. Sessão expirada tenta renovar uma vez e, se falhar, volta ao login. Credencial inválida não revela se o e-mail existe.

Este bloco não instala cliente, não cria tela de login e não coloca bypass.

## Roteiro de testes, ainda não executado

1. Usuário autenticado lê somente as clínicas do vínculo ativo.
2. Sessão ausente recebe negação em todas as tabelas.
3. Administrador altera o papel de outro membro e o evento nasce com o `auth.uid()` dele.
4. Profissional lê a clínica e os membros, e a alteração de papel falha.
5. Funcionário tem o mesmo limite de leitura, sem auditoria da clínica inteira.
6. Usuário da clínica B não vê linhas da clínica A.
7. Filtro ou `clinica_id` da outra clínica devolve vazio ou erro, sem vazar a linha.
8. Chamada de `definir_papel` sobre o próprio usuário falha.
9. Token expirado e renovação falha levam ao login, sem dados em cache clínico.
10. Senha errada falha sem criar sessão.

## O que exige aprovação antes de executar

- Criar o projeto na organização exclusiva, região `sa-east-1`.
- Gravar URL e chave publicável só em ambiente local ignorado pelo Git.
- Aplicar esta proposta como migration.
- Ligar confirmação de e-mail, proteção contra senha vazada e limite de tentativas.
- Criar as funções de convite e de desativação que ainda não estão neste SQL.
