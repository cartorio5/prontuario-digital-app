# Arquitetura

## Decisão deste bloco

O aplicativo é **React Native com Expo SDK 58, TypeScript e Expo Router**. O Supabase entra depois, num projeto separado, para PostgreSQL, Auth, Storage privado e Edge Functions. A organização é por domínio, com serviços desacoplados da interface.

O SDK 58 é o estável compatível com o Expo Go disponível em 14 de dezembro de 2026. O SDK 59 já existe como pré-lançamento, mas o Expo Go dessa versão só chega às lojas em 6 de janeiro de 2027. Por isso ele não foi instalado.

## Por que esta forma

- Expo Router coloca as rotas em arquivos e evita uma configuração de navegação paralela.
- TypeScript estrito e validação das leituras locais começam antes de existir formulário clínico.
- A tela usa componentes reutilizáveis e um layout que muda em 768 pontos de largura.
- SQLite local fica apenas planejado. Sem criptografia e gestão de chaves, rascunho clínico não será gravado no aparelho.
- O cliente não fala com o banco usando privilégio de servidor.

## Fluxo atual

```text
src/app/index.tsx
  -> useFoundationStatus
    -> loadFoundationStatus
      -> versão e plataforma locais
      -> buildFoundationSnapshot
  -> FoundationHome
```

Não há rede, banco, arquivo clínico nem fila de sincronização.

## Árvore

```text
src/app/                  rotas do Expo Router
src/components/home/      tela da fundação
src/components/ui/        estados genéricos de carregamento, erro e aviso
src/components/           texto e superfície com tema
src/features/foundation/  regras da fundação, sem interface
src/hooks/                estado da tela
src/lib/                  layout adaptativo
src/types/                tipos compartilhados
src/services/             reservado; sem cliente remoto
assets/                   ícones ainda placeholder do template
tests/                    testes unitários
docs/                     produto, arquitetura, requisitos e decisões
supabase/migrations/      reservado; sem SQL
```

## O que é plano, não código

- Autenticação e sessão.
- Postgres com RLS por clínica e por papel.
- Storage privado para foto e PDF.
- Edge Functions para validação, hash, OTP e operações que não podem confiar no cliente.
- Sincronização offline.
- Auditoria append-only e correção por adendo.

## Limites conscientes

- `@expo/ui` veio no template oficial e permanece instalado para formulários nativos futuros. A tela atual usa React Native, porque é texto, lista e botão, com o mesmo comportamento na web, no Android e no iOS.
- Shadcn UI e Radix não se aplicam a este aplicativo React Native.
- Não foram geradas as pastas `ios/` e `android/`. O Expo as produz por prebuild quando houver build nativo.
