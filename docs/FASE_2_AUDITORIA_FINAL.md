# Auditoria final da Fase 2

Data: 17/12/2026. Auditor: Grok 4.7. Escopo: frontend visual Clinical Atelier 2.0. Nenhuma correção de produto foi aplicada nesta auditoria. Não houve commit, push, deployment novo, migration, alteração de RLS, de usuários ou de clínicas.

## 1. Resumo executivo

A Fase 2 não está pronta para ser encerrada.

O aplicativo compila, o lint passa e 85 testes passam. Isso prova estabilidade do que foi escrito. Não prova qualidade visual nem preparação para o prontuário real.

As 30 telas existem como demonstração isolada. A sessão autenticada continua com Início e Configurações. Ligar o Supabase clínico nesses arquivos de demonstração misturaria dados fictícios com a interface real. A Fase 3 pode reutilizar tokens, botões e o casco de navegação. Não pode tratar `telas-*.tsx` como os módulos definitivos.

Nenhuma tela tem nota 4 em todas as dimensões com evidência. O Samsung Galaxy A30s não foi medido. O preview protegido não foi aberto depois do login da Vercel. O proprietário não aprovou a interface.

Decisão: **NÃO APROVADA**.

## 2. Estado real do projeto

- Expo SDK 58.1.3, Expo Router 58.1.0, React Native 0.88.2, React 19.3.0, pnpm 10.33.0.
- Rotas reais: `entrar`, `recuperar-senha`, `acesso-bloqueado`, `indisponivel`, `(app)/index`, `(app)/configuracoes`, `atelier`, `demonstracao`.
- A demonstração usa uma rota dinâmica, `demonstracao/[tela]`, não trinta arquivos.
- Git é um repositório local, sem remote. A Fase 2 está na cópia de trabalho, fora dos três commits existentes. Nenhum `.env` está versionado.
- `debug.log` na raiz é ruído do Crashpad e não está versionado.

## 3. Inventário auditado

As 30 identificações de `src/features/demonstracao/catalog.ts` têm função correspondente em `src/components/demonstracao/render-screen.tsx`.

Fotografadas nesta auditoria, no servidor local `http://localhost:3000`:

- Painel, 1366×900.
- Mapa facial, 1366×900, tema escuro.
- Odontograma, 1366×900, tema escuro. O documento não ultrapassou a largura.
- Documento, 1366×900, tema escuro.
- Prontuário, 390×844, tema escuro, só o topo.

Fotografadas na sessão de acabamento e não repetidas agora: anamnese, termos, histórico e galeria.

Sem fotografia: cadastro, perfil do paciente, configurações da demonstração, perfil profissional, evolução, procedimentos, materiais, antes e depois, editor, consentimento, assinatura local, assinatura remota, auditoria, login visual, carregamento, vazio, erro, confirmação, busca e formulário. São 21 telas. Existir no código não as aprova.

Larguras não exercitadas: 360×800, 412×915, 768×1024, 1024×768, 1280×900, 1920×1080. Também não houve paisagem, texto ampliado, teclado aberto nem aparelho nativo. A simulação de viewport no navegador não substitui o Samsung.

## 4. Matriz visual

Escala de 0 a 5. O padrão de encerramento exige 4 em cada dimensão. Traço significa dimensão não vista.

| Tela | Evidência | Resultado |
| --- | --- | --- |
| Painel | Foto 1366×900 | Composição de consultório reconhecível. Foco e demais larguras sem medição. |
| Mapa facial | Foto 1366×900 | Esquema geométrico. Acabamento abaixo de 4. O painel lateral aparece cortado na foto. |
| Odontograma | Foto 1366×900 | Arcada com coroa, raiz e dente 16 selecionado. Outras larguras sem foto. |
| Documento | Foto 1366×900 | Página desenhada e identificada como prévia. Não é um leitor de PDF. Acabamento abaixo de 4. |
| Prontuário | Foto 390×844 | Alerta e queixa legíveis. A barra inferior ficou fora do quadro. |
| Anamnese, termos, histórico, galeria | Fotos anteriores | Não reavaliadas agora. Não fecham 4 em tudo. |
| Outras 21 | Sem foto | Sem nota. Fora do padrão de aprovação. |

Telas aprovadas no critério integral: 0. Telas reprovadas ou sem evidência suficiente: 30.

## 5. Resultados técnicos

Executados nesta auditoria:

- `pnpm typecheck`: passou.
- `pnpm lint`: passou, sem avisos impressos.
- `pnpm test -- --ci`: 14 suítes, 85 testes, todos passaram.
- `pnpm run build:web`: exportou `dist`, com a rota `[tela]`.
- `pnpm exec expo install --check`: cinco pacotes fora da faixa recomendada.
- `pnpm dlx expo-doctor`: 19/20. `pnpm exec expo-doctor` não existe no projeto.

| Pacote | Instalado | Recomendado | Risco se ficar |
| --- | --- | --- | --- |
| `@expo/ui` | 58.1.2 | ~58.2.0 | Baixo hoje, porque o pacote não é importado. A defasagem menor pode crescer. |
| `expo` | 58.1.3 | ~58.1.4 | Baixo. Patch do SDK. |
| `expo-router` | 58.1.0 | ~58.1.1 | Médio. O roteador já causou tela preta quando faltou `Tabs.Screen`. |
| `react-native-worklets` | 0.13.0 | 0.13.3 | Médio. Afeta Reanimated. |
| `jest-expo` | 58.0.16 | ~58.0.17 | Baixo. Só o ambiente de teste. |

Plano, se for autorizado depois: instalar exatamente essas versões com `pnpm exec expo install`, e repetir typecheck, lint, Jest, Expo Doctor, export web, bundle Android e um passe em Entrar, nas abas e em `/demonstracao`. Não ignorar a verificação no `package.json` só para obter 20/20. Nesta auditoria nada foi atualizado.

`pnpm exec expo export --platform android --output-dir dist-android` concluiu. O artefato é `dist-android/_expo/static/js/android/entry-edc0abdcd0941cdc12ef6e115d032c87.hbc`, com 3,7 MB. Gerar o bundle não valida layout no aparelho.

Cobertura dos testes:

- Há testes de login, acesso, sessão fatiada, configuração pública, layout autenticado, Início, Configurações, casco e uma amostra da demonstração.
- Não há teste visual das 30 telas, nem de largura, nem de tema escuro, nem de CPF, nem de módulo clínico real.
- O teste da demonstração confere a lista de 30 identificações e uma tela de pacientes. Isso não inspeciona composição.

Não há `TODO` nem `FIXME` em `src`. Há pacotes instalados e não importados: `@expo/ui`, `expo-glass-effect`, `expo-image`, `expo-symbols`. A galeria `atelier` continua no código e nos testes, em paralelo com a demonstração. São dois protótipos.

## 6. Auditoria de segurança

Preservado e conferido no código:

- Login em `/entrar`. O texto informa que o cadastro público não está disponível.
- Recuperação de senha existe como rota e está desligada (`PASSWORD_RECOVERY_READY` é falso).
- Logout fica em Configurações reais.
- Sessão nativa usa SecureStore com `WHEN_UNLOCKED_THIS_DEVICE_ONLY`. Na web de desenvolvimento a sessão usa o armazenamento local.
- Grupos `Stack.Protected` separam entrada, bloqueio, indisponibilidade e área autenticada.
- A demonstração, quando a flag está desligada e o app não está em desenvolvimento, redireciona para `/entrar`.
- O cliente só aceita a URL `https` de `bxqgbsunyphlfbcmmrki` e chave `sb_publishable_`. Recusa `sb_secret_` e o trecho `service_role`.
- Papéis previstos: administrador, profissional e funcionário. O vínculo é por clínica.
- Pessoas da demonstração são fictícias. Não há CPF, foto real nem gravação.

Varredura do `dist` local desta auditoria: um arquivo contém as palavras `sb_secret_` e `service_role` como teste de recusa (`startsWith` e comparação). Nenhum arquivo contém `VERCEL_OIDC`. A chave publicável está no bundle, como toda variável `EXPO_PUBLIC_`. O valor não é impresso aqui.

Não foi feita varredura do JavaScript publicado na Vercel, porque o acesso anônimo recebe 302. O log do build do preview, da rodada anterior, mostrou o Expo carregando um `.env` e o nome `SUPABASE_SERVICE_ROLE_KEY`. Essa variável não está nas variáveis da Vercel e o código de `src` não a lê. A pendência é confirmar o artefato remoto, não uma prova de vazamento.

RLS, migrations, usuários e clínicas não foram alterados.

## 7. Vercel

Conferido agora, sem novo deployment:

- Conta `andregestor`.
- Time `andregestors-projects`.
- Projeto `prontuario-digital-app`, id `prj_cuztrwthLJzAtBkaaihr3lGURDuT`.
- Preview READY: https://prontuario-digital-17cf34ulu-andregestors-projects.vercel.app
- Produção READY e anterior: https://prontuario-digital-hkavfuflz-andregestors-projects.vercel.app, no domínio https://prontuario-digital-app.vercel.app
- Os dois endereços respondem 302 para o login da Vercel.
- `EXPO_PUBLIC_VISUAL_DEMO` existe só em Preview.
- Produção tem só a URL e a chave publicável do Supabase.
- O navegador desta auditoria chegou à tela de login da Vercel e parou. Não houve digitação de credencial. Entrar, Início, Configurações, logout, `/demonstracao`, atualização e tema no preview seguem pendentes para o proprietário.

## 8. Preparação para a Fase 3

| Módulo futuro | O que existe | O que falta antes de conectar dados |
| --- | --- | --- |
| Pacientes e cadastro | Lista, busca e formulário local na demonstração. Validação de três letras. | Tela real, CPF, responsável, estados de rede. O formulário não envia nada. |
| Perfil clínico | Cartão fictício de Pessoa Exemplo. | Modelo de dados e composição que receba um paciente. |
| Anamnese | Linhas de fato preenchidas. | Formulário de verdade, rascunho, erro e vazio. |
| Histórico e evolução | Linha do tempo e nota que só vive na tela. | Lista paginada e gravação. A nota não é um serviço. |
| Procedimentos e lotes | Tabelas com texto fixo. | Seleção, lote e quantidade vindos de serviço. |
| Odontograma | Arcada selecionável, quatro estados de exemplo. | Modelo por face do dente. Dá para aproveitar o desenho, não o estado local. |
| Mapa facial | Esquema sem dose. | Ilustração e contrato clínico. Hoje é referência visual, não mapa de aplicação. |
| Fotografias | Painéis coloridos, sem arquivo. | Captura, permissão e comparação real. |
| Termos e assinaturas | Texto, traço e passos narrativos. | Documento, assinatura com validade e trilha. A prévia declara que não tem valor jurídico. |
| Auditoria | Linhas fictícias. | Eventos do banco. A fundação já tem tabela de auditoria; a tela não a consulta. |

Componentes reaproveitáveis: tokens, `Screen`, botões, `EmptyState`, `ErrorState`, `LoadingState`, `SearchField`, `StatusBadge`, `SurfaceCard`, casco com `Tabs.Screen` e a lista de destinos desligados.

Componentes que precisam de extração ou de nova tela: tudo em `src/components/demonstracao/telas-*.tsx`. Eles importam fixtures e `openDemo`. Não recebem paciente, carregamento nem erro de rede.

Não há Zod nem máscara de CPF no projeto.

## 9. Problemas priorizados

### P0

Nenhum bloqueador novo de autenticação ou de tela preta foi encontrado. O layout autenticado declara `Tabs.Screen`.

### P1

| Id | Onde | Descrição | Evidência | Correção | Efeito na Fase 3 |
| --- | --- | --- | --- | --- | --- |
| P1-01 | `src/components/demonstracao/` | A interface clínica é um protótipo acoplado a dados fictícios. | As rotas autenticadas são só Início e Configurações. Os destinos clínicos estão `enabled: false` e não têm arquivo. | Criar telas reais que recebam dados, reutilizando tokens e o casco. Manter a demonstração isolada. | Ligar Supabase direto nesses arquivos reconstrói o fluxo clínico em cima de prévia. |
| P1-02 | Mapa, documento, estados, celular | O padrão visual de 4 em todas as dimensões não foi atingido. | Fotos desta auditoria e a matriz acima. 21 telas sem foto. | Completar composição, fotografar as 30 e repetir as larguras. | A Fase 3 herdaria telas que o proprietário ainda não aceitou. |
| P1-03 | Preview e Samsung | Falta a homologação de quem decide. | Login da Vercel interceptou o navegador. Não há sessão nativa medida no A30s. | O proprietário abre o preview autenticado e o Expo Go no aparelho. | Sem isso a fase não encerra, mesmo com testes verdes. |

### P2

| Id | Onde | Descrição | Correção |
| --- | --- | --- | --- |
| P2-01 | `components/ui` e `components/demonstracao` | Dois vocabulários visuais. O atelier antigo continua vivo. | A tela real usa `components/ui`. A demonstração deixa de ser a referência de implementação. |
| P2-02 | Controles da demonstração | Foco desenhado só no login. Não há ícones. | Anel de foco nos pressables e um conjunto pequeno de ícones, se a interface passar a precisar. |
| P2-03 | `package.json` | Quatro pacotes Expo instalados e não importados. | Decidir se saem ou se entram em uso. Não remover no escuro. |
| P2-04 | Expo Doctor | 19/20, cinco pacotes defasados. | Aplicar o plano da seção 5 só com autorização, e regressão em seguida. |
| P2-05 | Git | Sem remote. A fase inteira está sem commit. | Commit quando o proprietário pedir. Não é falha de tela. |
| P2-06 | `recuperar-senha` | Rota pronta e envio desligado. | Permanece assim até o bloco de e-mail. |
| P2-07 | Bundle publicado | O artefato da Vercel não foi lido. O log antigo citou o nome da chave de serviço no builder. | Varrer o JavaScript do preview com sessão autorizada, sem imprimir segredos. |

### P3

| Id | Onde | Descrição |
| --- | --- | --- |
| P3-01 | Larguras na demonstração | 248, 180, 148 e 220 estão fora da escala de espaço. |
| P3-02 | `debug.log` | Ruído local do Crashpad, fora do Git. |

## 10. Pendências de validação manual

1. Entrar na Vercel como `andregestor` e abrir `/demonstracao` no preview.
2. No mesmo preview: Entrar do aplicativo, Início, Configurações, logout, atualizar a página, tema claro e tema escuro.
3. No Samsung Galaxy A30s, com `pnpm start` e o endereço que o Metro imprimir na hora, abrir a demonstração a partir de Início ou Configurações.
4. Conferir barra inferior, Voltar, odontograma e mapa nesse aparelho.
5. Aprovar ou devolver a interface por escrito.

## 11. Parecer final

**NÃO APROVADA**.

O frontend de demonstração é navegável e o núcleo de autenticação está de pé. Isso não basta para sair da Fase 2. Faltam a qualidade visual comprovada nas 30 telas, a medição no aparelho, a abertura autenticada do preview e uma camada de interface clínica separada dos fixtures. A Fase 3 não deve começar em cima desta auditoria.

Sequência sugerida, sem executar agora:

1. Homologação do proprietário no preview e no Samsung.
2. Acabamento das telas abaixo de 4, com fotografia de todas.
3. Extração dos componentes clínicos para fora da demonstração.
4. Só então o primeiro módulo real, ainda sem declarar o produto pronto para consultório.
