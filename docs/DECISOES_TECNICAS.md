# Decisões técnicas

Registro do Bloco 01, em 14 de dezembro de 2026.

## SDK 58, não o SDK 59

`create-expo-app@latest --template default@58` gerou Expo 58.1.3, React Native 0.88.2, React 19.3.0 e Expo Router 58.1.0. O pacote `expo@59` existe como `next`, mas o Expo Go do SDK 59 só será publicado nas lojas em 6 de janeiro de 2027. O bloco pede compatibilidade com o SDK atual e com o Expo Go. Ficamos no SDK 58.

As versões mais novas oferecidas pelo pnpm para React Native, Reanimated e React Native Web foram ignoradas. Elas sairiam do conjunto testado pelo SDK.

## pnpm

O gerenciador do projeto é pnpm 10.33.0. O template foi criado com `pnpm create expo-app`. Pacotes adicionais entraram por `pnpm exec expo install`, para o Expo escolher a versão compatível.

Jest 30.5.2 e `jest-expo` 58.0.16 seguem a exigência do SDK 58. A biblioteca de testes de interface é `@testing-library/react-native` 14.1.1, porque `react-test-renderer` não atende React 19.

## Node.js e Git portáteis

A máquina não tinha Node.js nem Git no PATH. O instalador MSI do Node pediu administrador e não foi concluído. Foram usados os binários oficiais, sem alterar o restante do sistema além do PATH do usuário:

- Node.js 26.15.0 em `%LOCALAPPDATA%\Programs\node-v26.15.0-win-x64`
- MinGit 2.56.1.windows.2 em `%LOCALAPPDATA%\Programs\MinGit-2.56.1.2`
- pnpm 10.33.0, que já estava instalado e passou a funcionar com o Node no PATH

Node 26 é aceito pelo SDK 58. Node 23 e 25 não são.

## Código em `src/`

O template oficial do SDK 58 usa `src/app` como raiz das rotas e o alias `@/*`. Mantivemos esse padrão e acrescentamos `features`, `services`, `lib` e `types` dentro de `src/`. A pasta `tests/` ficou na raiz, como pedido para a fundação.

## Sem cliente Supabase e sem SQLite

Criar o cliente agora sugeriria uma conexão que não existe. A pasta `supabase/migrations` só reserva o lugar. SQLite não foi instalado: a decisão de cifra e de chave ainda não existe, e o bloco proíbe gravar dado clínico local sem essa estratégia.

## Tela sem abas de demonstração

O template trazia abas Home e Explore e a marca do Expo. Elas foram removidas para a primeira rota ser a fundação do produto, com carregamento, erro e lista do que não está ligado a backend.

## Identidade provisória

A paleta é verde-petróleo sobre fundo claro, com equivalente escuro. Os arquivos de ícone continuam os do template e estão documentados como placeholder. Não foi afirmada uma marca final.

## Web sem renderização no servidor

O template veio com `web.output` igual a `server`. No navegador, o HTML inicial saía no tema claro e em estado de carregamento, enquanto a primeira pintura do cliente lia o tema escuro do sistema. O aviso de hidratação vinha dessa diferença de atributos. A web deste bloco passa a `output: single`, um cliente único, e o tema do sistema só é aplicado depois da montagem. O produto principal continua sendo o aplicativo nativo.

## Porta 3000

Os scripts `start`, `android`, `ios` e `web` usam `--port 3000`.

## O que não foi decidido

Provedor de OTP, formato jurídico da assinatura, algoritmo de cifra local, modelo físico das tabelas e estratégia de sincronização. Decidir isso agora, sem o bloco de dados, criaria uma segurança de papel.
