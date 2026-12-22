# Auditoria final da Fase 2

Data: 22/12/2026. Auditor: Grok 4.7. Esta é a rodada de encerramento da Fase 2 web. Depois do aceite do proprietário, houve commit, push e publicação na Vercel. Não houve migration, alteração de RLS, de usuários ou de clínicas. A Fase 3 não foi iniciada.

A auditoria de 17/12/2026 permanece como registro histórico. A inspeção das 35 telas da rodada anterior não foi reaberta. Esta rodada fechou só as pendências ainda abertas.

## 1. Resumo executivo

A experiência **web** da Fase 2 está encerrada, aceita e publicada. O autofill real do Chrome foi confirmado nos modos claro e escuro. Acesso bloqueado, Sem conexão e a assinatura demonstrativa foram vistos de novo nesta rodada. Lint, TypeScript, 99 testes, export web, Expo Doctor 20/20 e `expo install --check` passaram. O bundle público não contém as variáveis privadas do Supabase nem da Autentique.

A experiência **nativa** continua **não aprovada**. Esta máquina não tem Android SDK, `adb`, emulador nem Xcode. Essa limitação permanece documentada e **não bloqueia** a entrega web.

Decisão web: **concluída e publicada**.  
Decisão nativa: **não aprovada**.  
Publicação: **realizada** no endereço https://prontuario-digital-app.vercel.app, deployment `dpl_5MUQryQkfV1Upr4FeowejuZJSvk7`, commit `2c7b884`.

O servidor local responde em `http://localhost:3000`.

## 2. Estado real do projeto

- Expo 58.1.4, Expo Router 58.1.1, React Native 0.88.2, React 19.3.0, pnpm.
- Identidade: Clinical Minimal. Sem novo redesign nesta rodada.
- Branch atual: `main`. Commit da entrega web: `2c7b88436b55ddc1ea4177be79f424f4a60acf98`. Remote: `https://github.com/cartorio5/prontuario-digital-app.git`. Produção: https://prontuario-digital-app.vercel.app.
- Conta de ensaio usada na validação: Acesso Virgem, Clinica Ensaio, administrador. A senha não entra neste relatório.

## 3. Resultado das 35 telas

A inspeção visual das 35 telas foi concluída na rodada anterior, com captura em viewport de celular. Esta rodada não reabriu essa lista.

Telas inspecionadas: 35/35. Resultado daquela inspeção: aprovadas.

## 4. Matriz dos 37 requisitos

| Requisito | Status | Evidência |
| --- | --- | --- |
| Login com e-mail e senha | Aprovado | Login real e abertura do Início, inclusive com credencial preenchida pelo Chrome |
| Recuperação sem envio | Aprovado | Aviso de recuperação inativa, sem e-mail |
| Acesso bloqueado | Aprovado | Tela vista nesta rodada; texto de perfil ausente; botão Sair |
| Sem conexão | Aprovado | Tela vista nesta rodada; retry restaurou o Início |
| Proteção das rotas | Aprovado | `/pacientes` sem sessão voltou a Entrar |
| Cinco abas | Aprovado | Barra inferior presente nas telas autenticadas |
| Início | Aprovado | Hierarquia revista em claro e escuro |
| Lista de pacientes | Aprovado | Foto da lista |
| Cadastro visual | Aprovado | Foto do formulário |
| Perfil do paciente | Aprovado | Foto da ficha |
| Prontuário | Aprovado | Foto do índice |
| Anamnese | Aprovado | Foto |
| Histórico | Aprovado | Foto |
| Evolução | Aprovado | Foto |
| Procedimentos | Aprovado | Foto |
| Materiais | Aprovado | Foto |
| Odontograma | Aprovado | Foto |
| Mapa facial | Aprovado | Foto |
| Termos | Aprovado | Foto |
| Galeria | Aprovado | Foto |
| Antes e depois | Aprovado | Foto |
| Editor | Aprovado | Foto |
| Consentimento | Aprovado | Foto |
| Assinatura na tela | Aprovado | Traço visível nesta rodada; confirmar, limpar e descartar |
| Assinatura remota | Aprovado | Foto; Autentique fora |
| Página documental | Aprovado | Foto |
| Auditoria | Aprovado | Foto |
| Configurações | Aprovado | Foto, vínculo da clínica e logout |
| Perfil profissional | Aprovado | Foto |
| Mapa dos módulos | Aprovado | Foto |
| Estados | Aprovado | Sete fotos |
| Logout | Aprovado | Saiu e abriu `/entrar` |
| Tema claro e escuro | Aprovado | Login, Início, Pacientes e Configurações nos dois modos; autofill conferido nos dois modos |
| Tablet | Aprovado | Conferido na consolidação anterior |
| Sem persistência clínica | Aprovado | `src` só lê `usuarios_perfis` e `clinica_usuarios`; nenhum insert clínico |
| Autentique isolada | Aprovado | `src` só cita a Fase 5; a prova permanece em `scripts/autentique-poc` |
| Aparelho nativo | Bloqueado | Sem aparelho, `adb`, SDK Android, emulador ou macOS |

Aprovados: 36. Parciais: 0. Reprovados: 0. Bloqueados: 1.

## 5. Resolução das pendências desta rodada

### Autofill

O Chrome da auditoria gravou a credencial de ensaio no gerenciador de senhas. Depois do logout, o próprio Chrome preencheu e-mail e senha em `/entrar`.

No modo escuro, os dois campos ficaram `rgb(28, 32, 36)`, com texto `rgb(244, 246, 248)`. No modo claro, os dois campos ficaram `rgb(255, 255, 255)`, com texto `rgb(23, 37, 43)`. Os campos permaneceram em `:-webkit-autofill`. O login com esses valores abriu o Início. Os gerenciadores de senha não foram desligados.

### Acesso bloqueado

Não havia conta bloqueada. Nenhuma permissão de produção foi alterada.

Mecanismo isolado: no Chrome da auditoria, a leitura de `usuarios_perfis` foi interceptada só naquela sessão e devolveu perfil ausente. A tela `/acesso-bloqueado` mostrou `Sua conta ainda não tem um perfil autorizado.` e o botão Sair. Nenhum dado clínico apareceu. Depois a interceptação foi desfeita.

### Sem conexão

Mecanismo isolado: só os pedidos ao host do Supabase foram bloqueados. O aplicativo local continuou no ar. A sessão autenticada abriu `/indisponivel` com `Sem conexão`. Não abriu ficha, agenda nem documento. Depois o bloqueio foi removido, `Tentar novamente` restaurou o Início.

### Assinatura demonstrativa

Na `/documentos/assinatura`, o traço contínuo apareceu no quadro, com a frase `Traço local, só nesta tela.` A confirmação mostrou `A confirmação ficou apenas nesta tela. O traço não foi guardado nem enviado.` Um novo traço foi feito com toque. Limpar e descartar zeraram o traço. A tela continua sem validade jurídica e sem persistência.

## 6. Correções já incorporadas

- Autofill: o CSS pinta o campo com a cor do tema claro e escuro, inclusive quando o Chrome aplica o preenchimento automático. Autocomplete da senha ficou `current-password`. O valor preenchido no documento passa para o estado da tela.
- Login: campos com identificador e nome, formulário HTML na web, alvo de `Recuperar senha` com 48 dp.
- Início: hierarquia pontual já revista na rodada anterior.
- Documentos: o título do termo deixou de quebrar no meio da palavra.
- Idioma: o documento em execução fica `pt-BR`. O HTML exportado também sai `pt-BR`.
- Assinatura: interpolação do traço e ações explícitas de limpar, confirmar e descartar.
- Recuperar senha: o aviso de envio desligado deixou de ser tratado como erro de campo.

Nenhuma correção nova de código foi necessária nesta rodada de encerramento. O autofill real confirmou a correção já presente.

## 7. Apontamentos do DevTools

O painel Issues do Chrome, na tela Entrar desta rodada, não registrou apontamento. O console mostrou só o convite para instalar o React DevTools.

| Apontamento | Origem | Tratamento |
| --- | --- | --- |
| `html lang="en"` no HTML inicial do Metro | Aplicativo, modo `web.output: "single"` | Em execução o documento fica `pt-BR`. O export de publicação já sai `pt-BR`. O HTML cru do Metro ainda nasce `en` até o JavaScript iniciar. Não bloqueia a publicação. |
| Campo de senha fora de `<form>` | Aplicativo | Corrigido. O login web tem um formulário. |
| Campo sem `id` ou `name` | Aplicativo | Corrigido. E-mail: `email`. Senha: `senha` / `password`. |
| Autofill com fundo claro no tema escuro | Aplicativo / Chrome | Corrigido e confirmado com gerenciador de senhas real. |
| Alvos de toque abaixo de 24 px | Aplicativo | Nenhum alvo abaixo de 24 px na tela Entrar da coleta anterior. `Recuperar senha` mede 48 px de altura. |
| Fonte Inter em `fonts.googleapis.com` | Aplicativo, recurso externo | Classificado. Não foi removido para não reabrir o Design System. |
| Botão de recarga no canto inferior | Ambiente do Metro | Fora da publicação. Não aparece no export. |
| Aviso `NO_COLOR` / `FORCE_COLOR` | Ambiente do terminal | Fora do aplicativo. |
| Convite do React DevTools | Ambiente de desenvolvimento | Fora do aplicativo. |

## 8. Resultados técnicos

Executados nesta rodada de encerramento:

- `pnpm lint`: passou.
- `pnpm typecheck`: passou.
- `pnpm test`: 17 suítes, 99 testes, todos passaram.
- `pnpm build:web`: exportou `dist`, com `lang="pt-BR"`.
- `pnpm dlx expo-doctor`: 20/20.
- `pnpm exec expo install --check`: dependências em dia.

Revalidação funcional no Chrome: autofill real, login com esses valores, acesso bloqueado, Sem conexão, retry da sessão, assinatura demonstrativa e logout.

## 9. Segurança

Preservado:

- Login, sessão, papéis e vínculo com a clínica.
- Proteção das rotas autenticadas.
- Recusa de `sb_secret_` e `service_role`.
- Recuperação desligada.
- Autentique fora de `src`.
- Sem persistência clínica.
- Sem alteração de usuários, clínicas ou RLS.

O bundle web exportado nesta rodada não contém os nomes nem os valores de `SUPABASE_SERVICE_ROLE_KEY`, `AUTENTIQUE_API_TOKEN`, `AUTENTIQUE_EMAIL_TESTE`, `AUTENTIQUE_WHATSAPP_TESTE` nem `VERCEL_OIDC_TOKEN`. A URL e a chave publicável entram no bundle, como toda variável `EXPO_PUBLIC_`. As menções a `service_role` e `sb_secret_` no pacote são só a recusa do cliente e o código da biblioteca Supabase. `.env` e `.env.local` estão ignorados pelo Git. Há segredos só no ambiente local da máquina; eles não entram no aplicativo nem no lote de versionamento.

A interceptação de perfil e o bloqueio do host Supabase existiram só no navegador da auditoria. Nada disso foi gravado no código nem no banco.

Ponto de atenção já conhecido: qualquer falha de leitura de perfil ou vínculo é tratada como falta de conexão. A interceptação da auditoria precisou devolver perfil ausente, e não um erro de consulta, para abrir Acesso bloqueado em vez de Sem conexão.

## 10. Validação nativa

Registro separado, sem bloquear a entrega web.

Nesta máquina:

- Não há pasta `ios/` nem `android/`.
- `adb` e `emulator` não estão no PATH.
- Não há Android SDK em `%LOCALAPPDATA%\Android\Sdk`.
- iOS nativo exige macOS. Esta máquina é Windows.

Nenhum ambiente nativo foi instalado.

O que existe: export web desta rodada. Bundles Android e iOS tinham sido gerados na consolidação anterior. Isso não aprova a experiência nativa.

Para validar depois, o proprietário precisa de um destes caminhos:

1. Instalar o Android Studio, ligar um aparelho com depuração USB ou abrir um emulador, e então executar o app com development build. Expo Go só cobre os módulos já embutidos.
2. Em um Mac, abrir o simulador iOS ou um iPhone com development build.
3. Gerar development build pelo EAS quando essa etapa for autorizada. Esta rodada não executou `eas build`.

Impacto: a Fase 2 web pode ser publicada. A distribuição comercial em aparelho continua pendente dessa validação.

## 11. Git

O lote da Fase 2 foi revisado, commitado e enviado para `origin/main`.

Commit da entrega: `2c7b88436b55ddc1ea4177be79f424f4a60acf98`  
Mensagem: `feat: complete phase 2 clinical minimal frontend`

Não entraram no lote:

- `.env`, `.env.local`
- `dist/`, `dist-android/`, `dist-ios/`, `.tmp-visual/`
- `.cursor/`
- `scripts/autentique-poc/saida/`

Entraram código, testes, documentos, `package.json`, `pnpm-lock.yaml`, `app.json`, `.env.example`, `.gitignore`, `scripts/fix-web-lang.mjs` e `scripts/autentique-poc/` sem a pasta `saida/`.

Não foram encontrados segredos versionáveis. `.env.example` só lista nomes de variáveis.

## 12. Publicação e rollback

A publicação autorizada foi concluída.

1. Commit `2c7b884` na `main`.
2. Push de `main` para `origin`.
3. A Vercel executou typecheck, lint, 99 testes e `build:web`.
4. Deployment `dpl_5MUQryQkfV1Upr4FeowejuZJSvk7`, status Ready, clonado de `2c7b884`.
5. Produção conferida em `https://prontuario-digital-app.vercel.app`.

Validação em produção: o HTML saiu com `lang="pt-BR"` e a identidade Clinical Minimal. Login, recuperação demonstrativa, proteção de `/pacientes` sem sessão, Início, Pacientes, perfil de Pessoa Exemplo, prontuário, Documentos, Configurações, logout e os modos claro e escuro responderam. Os recursos estáticos conferidos retornaram HTTP 200. Não houve regressão relevante.

Rollback de referência, imediatamente anterior a esta publicação:

- Commit: `c6b171c73f4af7126d85d0ac28871328307ce86c`
- Deployment: `dpl_27N87mo41CrL88JTZeQimmeLyjXc`

Para voltar, promover de novo esse deployment no painel da Vercel, ou reverter o commit e publicar outra vez.

## 13. Pendências remanescentes

- Validação em aparelho Android e iOS, obrigatória antes da distribuição comercial.
- O HTML inicial do Metro ainda abre com `lang="en"` até o JavaScript iniciar. O export de publicação já sai `pt-BR`.
- A fonte Inter continua vindo do Google Fonts.

A entrega web está publicada. A pendência nativa não reabre a Fase 2 web e impede só a distribuição comercial em aparelho.

## 14. Parecer

A Fase 2 web está **oficialmente concluída e publicada**.

A Fase 2 **não está encerrada por completo no nativo**, porque nenhum aparelho Android ou iOS pôde ser aberto nesta máquina.

A Fase 3 não foi iniciada.
