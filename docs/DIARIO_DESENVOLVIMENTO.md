# Diário de desenvolvimento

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
