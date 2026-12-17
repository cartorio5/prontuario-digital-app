# Roteiro de aplicação — Bloco 02.5

Estado: **já aplicado em 15/12/2026**. Não executar este roteiro de novo. O SQL Editor gravou a fundação no projeto `bxqgbsunyphlfbcmmrki`, região `sa-east-1`: cinco tabelas, sete políticas, quatro gatilhos, doze funções e dez permissões. O histórico `supabase_migrations` ainda não foi regularizado. Uma segunda execução encontra `objetos da fundacao ja existem`.

## Antes de aplicar

1. Confirmar no painel o nome `prontuario-digital-app-br`, o Project ID `bxqgbsunyphlfbcmmrki` e a região `sa-east-1`.
2. Em Authentication → Providers → Email, desligar “Allow new users to sign up”. Manter o provedor Email ligado.
3. Em Authentication → Users, confirmar que a lista está vazia. Se houver qualquer pessoa real, parar.
4. Confirmar que a versão do Postgres do projeto é 15 ou superior.
5. Abrir o SQL Editor como `postgres`. Não usar `service_role`, `anon` nem `authenticated`.

## Aplicação

Esta seção registra o que já ocorreu em 15/12/2026. Não rodar o arquivo de novo.

Rodar o arquivo da migration uma única vez. Ele não contém `commit` nem `create index concurrently`, então cabe numa transação. O SQL Editor já envolve o script numa transação: não acrescentar outro `begin`. Se qualquer comando falhar, nada permanece.

O arquivo cria cinco tabelas de fundação, o catálogo de dez permissões, funções, gatilhos e políticas. Não cria paciente, atendimento, bucket nem usuário.

## Depois de aplicar

Rodar `supabase/tests/verificacao_pos_aplicacao_bloco_02_5.sql`. O resultado esperado:

- `postgres` com `rolbypassrls` verdadeiro;
- as cinco tabelas e o esquema `private` presentes, com `auth.users` e `auth.uid()` também presentes;
- RLS ligado e forçado nas cinco tabelas;
- `anon`, `public` e `service_role` sem privilégio de coluna;
- `authenticated` com leitura e, só em `clinicas` e `usuarios_perfis`, atualização das colunas de nome e documento;
- dez linhas em `papeis_permissoes`;
- funções `security definer` com `search_path` vazio, e `public.definir_papel` como invoker;
- sete políticas;
- nenhuma das cinco tabelas em publicação do Realtime.

Na API, com a chave publicável e sem sessão, `GET /rest/v1/clinicas?select=id` deixa de responder `PGRST205`. A resposta esperada é recusa de privilégio.

Conferir no painel que o esquema `private` não entrou nas schemas expostas da API.

## Primeira clínica e primeiro administrador

Isto fica fora da migration e só depois da verificação acima.

1. Criar no Authentication um usuário fictício, por exemplo `admin.fundacao@example.test`, com confirmação automática. Não usar nome, e-mail ou documento de pessoa real. Não gravar a senha no Git.
2. Copiar o UUID gerado.
3. No SQL Editor, ainda como `postgres` e sem JWT, executar apenas:

```sql
select private.estabelecer_clinica_inicial(
  'Clinica Fundacao',
  null,
  '<uuid-do-usuario-ficticio>'::uuid,
  'Admin Fundacao'
);
```

4. Confirmar um vínculo `administrador` e um evento de auditoria com `ator_id` nulo. A função recusa qualquer `auth.uid()` preenchido, então não chamá-la pelo aplicativo.

## Rollback

Se a verificação falhar, ou se for preciso desfazer a fundação antes de existir dado clínico, rodar numa transação, como `postgres`, o arquivo `supabase/rollback/20261214180000_fundacao_multiclinica_rls_down.sql`.

Ele remove as políticas, as cinco tabelas, as funções e o esquema `private`. Não apaga `auth.users`. Repetir a execução é seguro: os `drop` são condicionais.

Depois, as cinco tabelas e o esquema `private` precisam estar ausentes, e `auth.users` precisa continuar existindo. Um usuário fictício criado no Authentication permanece e pode ser apagado à parte no painel.
