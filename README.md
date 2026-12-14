# Prontuário Digital

Aplicativo mobile novo para prontuário eletrônico de odontologia e harmonização orofacial, em Android, iOS e tablet. Este repositório está na **Fase 1, Bloco 01**: somente a fundação local.

Não há pacientes, fotos, termos, assinaturas nem servidor conectado. A tela inicial deixa isso explícito.

## Requisitos locais

- Node.js 22.13 ou superior na linha 22, 24.3 ou superior na linha 24, ou Node.js 26. Este ambiente usa Node.js 26.15.0.
- pnpm 10.33.0. Não use npm ou yarn neste projeto.
- Git.
- Para aparelho físico: Expo Go compatível com o **SDK 58**. O SDK 59 ainda não deve ser usado neste bloco, porque o Expo Go correspondente só chega às lojas em 6 de janeiro de 2027.

O ícone e a splash ainda são os placeholders do template Expo. A paleta da tela já é a identidade provisória.

## Executar

Na pasta do projeto:

```bash
pnpm install
pnpm start
```

O Metro sobe na porta **3000**.

### Celular ou tablet, Android e iOS

1. Instale o Expo Go atualizado pela loja do aparelho.
2. Confirme que o aparelho e o computador estão na mesma rede.
3. Rode `pnpm start`.
4. Escaneie o QR Code com o Expo Go no Android, ou com a câmera no iPhone.
5. No tablet, o mesmo projeto abre em duas colunas quando a largura útil chega a 768 pontos.

Não há emulador Android nem simulador iOS configurados nesta máquina. iOS nativo exige macOS. A verificação feita aqui foi Web, TypeScript, lint, testes e empacotamento web.

### Navegador

```bash
pnpm web
```

Abra `http://localhost:3000`. O navegador não substitui o teste no Expo Go.

## Scripts

| Comando | Função |
| --- | --- |
| `pnpm start` | Servidor de desenvolvimento na porta 3000 |
| `pnpm web` | Mesmo servidor, abrindo a versão web |
| `pnpm typecheck` | Verificação TypeScript |
| `pnpm lint` | ESLint do Expo |
| `pnpm test` | Testes unitários, sem modo watch |

## O que este bloco contém

- Expo SDK 58, React Native 0.88, TypeScript e Expo Router.
- Tela inicial com carregamento, erro e conteúdo local.
- Pastas de domínio, serviços, testes, documentação e `supabase/migrations` vazia.
- Nenhum projeto Supabase, nenhuma migration e nenhuma publicação.

## Segurança

Segredos de servidor, inclusive `service_role`, não entram no aplicativo nem no Git. O arquivo `.env` está ignorado. `.env.example` só documenta o limite futuro e não contém chaves.

Não existe criptografia configurada. Não existe bucket. Não existe assinatura. Nada disso deve ser descrito como pronto.

## Próximo passo

O bloco seguinte recomendado é criar, somente com aprovação explícita, um projeto Supabase **novo e separado**, com autenticação e isolamento multi-clínica, ainda sem tabelas clínicas definitivas. Esse bloco não foi executado.
