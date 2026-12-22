# Diário de desenvolvimento

## 2026-12-22 — Publicação e encerramento oficial da Fase 2 web

Execução assistida por Grok 4.7. O proprietário autorizou commit, push e publicação. O commit `2c7b88436b55ddc1ea4177be79f424f4a60acf98` (`feat: complete phase 2 clinical minimal frontend`) foi enviado para `origin/main`. A Vercel publicou o deployment `dpl_5MUQryQkfV1Upr4FeowejuZJSvk7`, Ready, no endereço https://prontuario-digital-app.vercel.app, a partir do commit `2c7b884`. A produção passou a servir o frontend Clinical Minimal, com `lang="pt-BR"`. Em produção foram conferidos login, recuperação demonstrativa, proteção de rotas, Início, Pacientes, perfil, prontuário, Documentos, Configurações, logout e os modos claro e escuro. O rollback permanece disponível no commit `c6b171c73f4af7126d85d0ac28871328307ce86c` e no deployment `dpl_27N87mo41CrL88JTZeQimmeLyjXc`. A Fase 2 web fica oficialmente concluída e publicada. A validação nativa Android e iOS continua pendente e obrigatória antes da distribuição comercial. A Fase 3 não foi iniciada.

## 2026-12-22 — Encerramento da Fase 2 web

Execução assistida por Grok 4.7. A auditoria final está em `docs/FASE_2_AUDITORIA_FINAL.md`. O autofill real do Chrome foi confirmado no claro e no escuro. Acesso bloqueado, Sem conexão e a assinatura demonstrativa foram vistos de novo. Lint, typecheck, 99 testes, export web, Expo Doctor 20/20 e `expo install --check` passaram. O bundle público não contém as variáveis privadas do Supabase nem da Autentique. A validação nativa permanece bloqueada e não impede a entrega web. Não houve commit, push nem publicação na Vercel. A Fase 3 não foi iniciada.

## 2026-12-22 — Fechamento da Fase 2

Execução assistida por Grok 4.7. A auditoria final está em `docs/FASE_2_AUDITORIA_FINAL.md`. O Metro voltou a responder em `http://localhost:3000`. As 35 telas foram revistas. Acesso bloqueado, Sem conexão e o traço da assinatura foram vistos. Lint, typecheck, 99 testes, export web, Expo Doctor 20/20 e `expo install --check` passaram. A validação nativa permanece bloqueada: esta máquina não tem Android SDK, emulador nem Xcode. Não houve commit, push nem publicação na Vercel. A Fase 2 web fica apta para o aceite e para a publicação, depois da autorização. A Fase 3 não foi iniciada.

## 2026-12-22 — Consolidação da Fase 2

Execução assistida por Grok 4.7. A auditoria final está em `docs/FASE_2_AUDITORIA_FINAL.md`. O aplicativo autenticado foi percorrido em Clinical Minimal, no claro e no escuro, em 320, 390 e 768. Overflow, copy, trilho do tablet e documentos conflitantes foram corrigidos. Lint, typecheck, 95 testes, export web, Expo Doctor 20/20 e bundles Android e iOS passaram. Nenhum aparelho nativo foi aberto. Não houve commit, push nem publicação na Vercel. A Fase 2 fica apta para o aceite do proprietário.

## 2026-12-17 — Produção atualizada no endereço fixo

Execução assistida por Grok 4.7. Publicação manual autorizada no projeto existente. Deployment `dpl_dSNLyx9Xb3ZuphDnsKnD2pJncZsH`, READY, produção, com alias https://prontuario-digital-app.vercel.app. Vercel Authentication permaneceu ativa. O acesso anônimo responde 302. A tela autenticada não foi aberta. Supabase, RLS, usuários e senhas não foram alterados. O repositório Git privado continua aguardando a conta indicada pelo proprietário.

## 2026-12-17 — Estratégia do endereço fixo

Execução assistida por Grok 4.7. O aplicativo autenticado passou a ser a experiência principal: Início, Pacientes, Registro, Documentos e Configurações. Os dados continuam fictícios e identificados. A rota `/demonstracao` redireciona para o aplicativo. O Expo Go deixa de ser o acompanhamento do frontend. O Git ainda não tem remote e a Vercel não está ligada a um repositório, então esta etapa não publicou no endereço fixo. O comando de build da Vercel passou a exigir TypeScript, ESLint, Jest e export web.

## 2026-12-17 — Preview do bloco 02.8.8

Execução assistida por Grok 4.7. Novo preview protegido, sem promover a produção: `https://prontuario-digital-o8zsvouyg-andregestors-projects.vercel.app/demonstracao`. Deployment `dpl_EWyySReugkUNCTeHYNHGS8uGMNDG`, READY, target nulo, Vercel Authentication. A produção continua em `dpl_5pK7dZAdSGFZyaGRZAHzBAv5SPDS`. O acesso anônimo responde 302 para o login da Vercel. A página autenticada não foi aberta. Supabase, autenticação, RLS e dados não foram alterados.

## 2026-12-17 — Bloco 02.8.8, separação da apresentação

Execução assistida por Grok 4.7. Classificação: não passou. As vistas de painel, lista, perfil, prontuário, odontograma, mapa facial, galeria, termos, documento e assinatura passaram a receber modelos tipados. As fixtures ficaram no adaptador da demonstração. A Fase 2 continua aberta: faltam fotografia das 30 telas nos quatro modos, o Samsung, o preview autenticado e a autorização para o patch do Expo Router. A Fase 3 não começou. Não houve commit, push, deployment nem alteração de Supabase.

## 2026-12-17 — Auditoria final da Fase 2

Execução assistida por Grok 4.7. Classificação: não aprovada. A auditoria está em `docs/FASE_2_AUDITORIA_FINAL.md`. O código compila, o lint passa e as 14 suítes (85 testes) passam. O export web e a checagem do bundle local não encontraram `service_role` utilizável. O Expo Doctor permanece em 19/20. Nenhuma das 30 telas atingiu nota 4 em todas as dimensões com evidência visual. O Samsung Galaxy A30s e o preview autenticado não foram validados. A Fase 3 não foi iniciada. Não houve commit, push, novo deployment, migration nem alteração de autenticação.

## 2026-12-17 — Bloco 02.9, hospedagem web na Vercel

Execução assistida por Grok 4.7. Classificação: passou com ressalva. A Fase 2, o redesign Clinical Atelier, permanece no código publicado. A migração para a conta Thais e o time `cartorios-projects` foi cancelada. A conta definitiva é `andregestor`, e-mail `andrerecuperacao19@gmail.com`, time `andregestors-projects`.

O projeto anterior `prj_kGEyAn97H6AuKSJbWJ3GTwWe4Nr8` já não existia nesse time. Foi recriado com o mesmo nome, `prontuario-digital-app`, agora `prj_cuztrwthLJzAtBkaaihr3lGURDuT`. O domínio principal https://prontuario-digital-app.vercel.app aponta para o deployment `dpl_5pK7dZAdSGFZyaGRZAHzBAv5SPDS`. A Vercel Authentication protege todos os endereços, inclusive o domínio principal. Não há domínio personalizado nem deploy automático. O GitHub não foi conectado.

As únicas variáveis remotas são `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, em Production e Preview, apontando para `bxqgbsunyphlfbcmmrki`. O bundle não contém `service_role` utilizável nem token OIDC. Supabase, autenticação do aplicativo e os projetos `os-clinica-producao` e `maec-demo` não foram alterados.

`pnpm typecheck`, `pnpm lint` e `pnpm test -- --ci` (13 suítes, 82 testes) passaram. O export web gerou `dist`. O acesso anônimo ao domínio responde o login da Vercel. Login do ensaio, Início, Configurações, navegação, atualização, logout, responsividade e console ficam para validação manual do proprietário, já autenticado na Vercel.

Esta publicação é somente um ambiente de testes do frontend. Não está pronta para uso clínico. A integração da API Autentique fica para a Fase 5.

## 2026-12-16 — Bloco 02.6.10, histórico da migration regularizado

Execução assistida por Grok 4.7. Classificação: passou. O CLI 2.99.0, vinculado a `bxqgbsunyphlfbcmmrki` (`prontuario-digital-app-br`, `sa-east-1`), registrou a versão `20261214180000` como aplicada com `supabase migration repair --status applied --linked 20261214180000`. O repair gravou o histórico e não reexecutou o SQL.

`supabase migration list --linked` mostra `20261214180000` no local e no remoto. O banco conserva as cinco tabelas com RLS forçado, dez permissões, zero clínicas, zero perfis, zero vínculos e zero eventos de auditoria. Nenhuma outra versão foi registrada. Não houve db push, db reset, db pull, rollback, commit, push nem deploy.

## 2026-12-16 — Bloco 02.6.6, regularização preparada

Execução assistida por Grok 4.7. No Postgres 17.12 do projeto `bxqgbsunyphlfbcmmrki`, região `sa-east-1`, o esquema `supabase_migrations` segue ausente. A referência oficial do CLI é [Repair the migration history table](https://supabase.com/docs/reference/cli/supabase-migration-repair). O comando `supabase migration repair <versão> --status applied` insere o registro de histórico; `--status reverted` apaga esse registro. Nenhum dos dois executa o SQL da migration. Exige `supabase link` no projeto certo.

A versão local é `20261214180000`, no arquivo `supabase/migrations/20261214180000_fundacao_multiclinica_rls.sql`. O repair ainda não foi executado. Não houve alteração remota, commit, push nem deploy.

## 2026-12-16 — Bloco 02.6.5, auditoria da fundação já aplicada

Execução assistida por Grok 4.7. Classificação: passou com ressalva. Em 15/12/2026, às 15:17 no horário de Brasília, o SQL Editor do painel (`supabase/dashboard-query-editor`, papel `postgres`, região `sa-east-1`) enviou o script do Bloco 02.6. Às 15:23 o mesmo texto foi recusado com `objetos da fundacao ja existem`.

O banco tem as cinco tabelas `clinicas`, `usuarios_perfis`, `clinica_usuarios`, `papeis_permissoes` e `auditoria_eventos`, sete políticas de RLS, quatro gatilhos ativos e doze funções. Há dez permissões no catálogo. Contagens: zero clínicas, zero perfis, zero vínculos, zero eventos de auditoria, zero usuários de Auth e zero buckets. O cadastro público responde `disable_signup=true`. O RLS está habilitado e forçado nas cinco tabelas. `anon` não recebeu privilégio; a API respondeu SQLSTATE `42501`. As schemas expostas são `public` e `graphql_public`; `private` responde `406 PGRST106`.

A ressalva é o histórico vazio. Os corpos das funções coincidem com o arquivo local, com CRLF gravado pelo editor. O log não identifica a pessoa, não traz uma linha explícita de `COMMIT` e não registra quando o cadastro público foi desligado. A regra `.cursor/mcp.json` do `.gitignore` está só na cópia de trabalho.

## 2026-12-14 — Bloco 02.5, preparação sem aplicação

Execução assistida por Grok 4.7. A migration e o rollback corrigido continuam só no disco. O projeto `bxqgbsunyphlfbcmmrki` respondeu às cinco tabelas com 404 `PGRST205`. O cadastro público por e-mail segue ligado. A chave publicável não lista usuários, então a ausência de pessoas reais não foi confirmada no Auth. A migration não foi aplicada. Não houve commit, push nem deploy.

## 2026-12-14 — Bloco 02.4.2, ensaio em PostgreSQL descartável

Execução assistida por Grok 4.7. A migration `20261214180000_fundacao_multiclinica_rls.sql` rodou somente num PostgreSQL 16.11 portátil, em `127.0.0.1:55432`, com um stub de `auth.users` e `auth.uid()`. Não houve SQL no projeto `bxqgbsunyphlfbcmmrki`, nem em outro projeto. Não houve commit, push, deploy nem usuário real.

Os ensaios de RLS, o primeiro administrador, o acesso entre clínicas, a autoelevação e a troca concorrente de papéis passaram. O rollback original falhou porque políticas ainda referenciavam funções e a tabela de vínculos. O arquivo local passou a remover as políticas antes das tabelas. Reaplicada a migration, o rollback limpou as cinco tabelas e o esquema `private` e deixou `auth.users` e `auth.uid()`. A repetição do rollback também concluiu. O cadastro público por e-mail do projeto remoto não foi alterado.

## 2026-12-14 — Bloco 02.4.1, auditoria da migration

Revisão independente do SQL, sem aplicação no banco. A migration passa a recusar `service_role`, a exigir `bypassrls` no papel que a cria e a rejeitar papel nulo. O rollback confere se a tabela existe antes de remover o gatilho. Os testes estáticos subiram para 19 e não substituem execução em PostgreSQL.

## 2026-12-14 — Bloco 02.4, migration preparada

Execução assistida por Grok 4.7. A migration `20261214180000_fundacao_multiclinica_rls.sql` foi escrita e não foi aplicada. O projeto autorizado continua `bxqgbsunyphlfbcmmrki`. As cinco tabelas responderam 404 `PGRST205`. O cadastro público por e-mail segue ligado e não foi alterado. Não houve commit, push, deploy, usuário nem bucket.

`pnpm typecheck`, `pnpm lint` e `pnpm test -- --ci` (4 suítes, 17 testes) passaram. Não há Postgres local para executar o SQL.

## 2026-12-14 — Bloco 02.3, cliente Supabase

Execução assistida por Grok 4.7. O arquivo local passou a se chamar `.env`, ignorado pelo Git, com a URL reduzida à origem do projeto. Foram instalados `@supabase/supabase-js` 2.120.0 e `expo-secure-store` 58.0.4. O cliente fica em `src/lib/supabase`, recusa chave de servidor e recusa os projetos de outros sistemas. No aparelho a sessão é fatiada e gravada no cofre; na web de desenvolvimento usa o armazenamento do navegador.

A consulta somente leitura ao projeto `bxqgbsunyphlfbcmmrki` respondeu: Auth health 200, Auth settings 200 e ausência da tabela `clinicas` com código PGRST205. Esse reference id não é o de OS Clínica, OS Imponência nem ACIMI. A conta do CLI que listou projetos não exibiu o nome `prontuario-digital-app-br`. O Auth desse projeto ainda aceita cadastro público por e-mail; isso não foi alterado. Nenhuma tabela, usuário, migration, bucket ou deploy foi criado.

`pnpm typecheck`, `pnpm lint`, `pnpm test -- --ci` (3 suítes, 13 testes) e `pnpm dlx expo-doctor` (20/20) concluíram sem erro. A chave publicável não aparece em arquivo rastreado. O cofre nativo não foi exercitado em aparelho ou emulador.

## 2026-12-14 — Bloco 02, proposta sem execução

Conferência local: Node.js 26.15.0, Git com um commit do template e a fundação ainda fora desse commit. Não há cliente Supabase, `.env`, SQL nem vínculo com outro sistema. A listagem remota de projetos não foi concluída porque a autenticação do painel não permaneceu aberta. A proposta de tabelas, RLS e papéis ficou em `docs/PROPOSTA_SUPABASE_BLOCO_02.md`. Nada foi criado no Supabase.

## 2026-12-14 — Bloco 01, fundação local

Execução assistida por Grok 4.7, no projeto `prontuario-digital-app`, sem alterar outro sistema clínico.

### Ambiente encontrado

- Windows 10 Pro 10.0.19045, 64 bits.
- Node.js, npm, Git, adb, emulador e Java ausentes do PATH.
- WSL sem distribuição.
- pnpm 10.33.0 já existia, mas não rodava sem Node.
- A pasta só continha o prompt da fase. Não havia `.env` nem repositório Git.
- O instalador MSI do Node.js LTS pediu elevação de administrador e não foi concluído.

### Ambiente adotado

- Node.js 26.15.0 portátil, compatível com o Expo SDK 58.
- MinGit 2.56.1.windows.2 portátil.
- PATH do usuário atualizado para o Node, o pnpm e o Git.
- Identidade global do Git já estava configurada. Nenhuma credencial foi lida nem registrada.

### O que foi criado

- Aplicativo com `pnpm create expo-app@latest . --template default@58`.
- Expo 58.1.3, React Native 0.88.2, Expo Router 58.1.0, TypeScript 6.0.3.
- Tela inicial da fundação, com carregamento, erro e layout de tablet.
- Jest 30.5.2, jest-expo 58.0.16 e Testing Library 14.1.1.
- Documentação deste diretório e `supabase/migrations` sem SQL.

### O que não foi feito

- Nenhum acesso a banco, painel ou código de outro prontuário.
- Nenhuma migration.
- Nenhuma publicação em loja, EAS ou Supabase.
- Nenhum dado real ou fictício de paciente.

### Verificação executada

- `pnpm typecheck`: concluiu sem erros.
- `pnpm lint`: concluiu sem erros, com ESLint 9.39.5 e `eslint-config-expo` 58.0.4.
- `pnpm test -- --ci`: 2 suítes, 9 testes, todos passaram.
- `pnpm dlx expo-doctor`: a primeira tentativa falhou por queda de TLS ao consultar a API do Expo. A repetição passou 20 de 20 verificações.
- `pnpm exec expo export --platform web`: concluiu e gerou `dist`, que permanece ignorado pelo Git.
- Navegador em `http://localhost:3000`: a tela mostrou a fundação, a versão 0.1.0 e a plataforma Web. Em 390 pontos de largura o conteúdo fica em uma coluna. Em 1100 pontos, o texto e os cartões ficam lado a lado, sem estourar a largura.
- Não houve teste em aparelho físico, emulador Android nem simulador iOS. Esta máquina não tem adb, emulador nem Java no PATH.

### Segurança conferida

A busca no código versionável encontrou a expressão `service_role` apenas em textos que proíbem o uso dela. Não há `.env` com segredo. O prompt original da fase foi guardado em `docs/` e não contém chave de serviço.
