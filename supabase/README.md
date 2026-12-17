# Supabase

Esta pasta reserva o lugar das migrations e, nas fases seguintes, das Edge Functions.

O cliente do aplicativo fica em `src/lib/supabase` e recebe somente a URL e a chave publicável do projeto exclusivo.

Nesta etapa:

- a URL e a chave publicável ficam no `.env` local, ignorado pelo Git;
- a migration `20261214180000_fundacao_multiclinica_rls.sql` já está aplicada no projeto `bxqgbsunyphlfbcmmrki`, região `sa-east-1`, desde 15/12/2026;
- o banco tem cinco tabelas, sete políticas de RLS, quatro gatilhos, doze funções e dez permissões;
- o esquema `supabase_migrations` ainda não existe; o histórico do runner não foi regularizado;
- não há SQL clínico, clínica, usuário nem bucket;
- a chave `service_role` não deve ser copiada para o app;
- o esquema `private` permanece fora das schemas expostas da API.

Não executar de novo a migration nem `supabase/deploy/bloco_02_6_aplicacao_controlada.sql`. O comando que só marca o histórico, e somente após autorização explícita e `supabase link` nesse projeto, é:

```bash
supabase migration repair 20261214180000 --status applied
```

`applied` insere o registro. `reverted` apaga o registro. Os dois não rodam o SQL da fundação. Não usar `db pull` nem criar `supabase_migrations` à mão.

O rollback manual fica fora de `supabase/migrations`, em `supabase/rollback/`. O roteiro de ensaio fica em `supabase/tests/` e termina em `ROLLBACK`. A verificação posterior à aplicação é somente leitura e está em `supabase/tests/verificacao_pos_aplicacao_bloco_02_5.sql`. O passo a passo original está em `docs/ROTEIRO_APLICACAO_BLOCO_02_5.md` e não deve ser reexecutado.
