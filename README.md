# Prontuário Digital

Aplicativo mobile para prontuário eletrônico de odontologia e harmonização orofacial, em Android, iOS e tablet. Também abre no navegador.

A identidade visual é **Clinical Minimal**. A autenticação, a sessão e o vínculo com a clínica são reais. O miolo clínico da Fase 2 é demonstração visual: dados fictícios, sem gravação e sem validade jurídica.

## Requisitos locais

- Node.js 22.13 ou superior na linha 22, 24.3 ou superior na linha 24, ou Node.js 26.
- pnpm 10.33.0. Não use npm, yarn ou bun neste projeto.
- Git.
- Para aparelho físico: Expo Go compatível com o **SDK 58**.

## Executar

Na pasta do projeto:

```bash
pnpm install
pnpm start
```

O Metro sobe na porta **3000**. Abra `http://localhost:3000`.

### Celular ou tablet, Android e iOS

1. Instale o Expo Go atualizado pela loja do aparelho.
2. Confirme que o aparelho e o computador estão na mesma rede.
3. Rode `pnpm start`.
4. Escaneie o QR Code com o Expo Go no Android, ou com a câmera no iPhone.
5. No tablet, o mesmo projeto abre com barra lateral quando o lado menor chega a 768 pontos.

Não há emulador Android nem simulador iOS configurados nesta máquina. iOS nativo exige macOS. Gerar o bundle nativo não substitui o teste no aparelho.

## Scripts

| Comando | Função |
| --- | --- |
| `pnpm start` | Servidor de desenvolvimento na porta 3000 |
| `pnpm web` | Mesmo servidor, abrindo a versão web |
| `pnpm typecheck` | Verificação TypeScript |
| `pnpm lint` | ESLint do Expo |
| `pnpm test` | Testes unitários, sem modo watch |
| `pnpm build:web` | Exportação web em `dist` |

## O que esta fase contém

- Expo SDK 58, React Native 0.88, TypeScript e Expo Router.
- Login real, sessão, papéis e proteção de rotas.
- Frontend autenticado completo, com dados fictícios identificados.
- Cliente Supabase limitado à URL e à chave publicável.
- Prova Autentique isolada em `scripts/autentique-poc/`, fora do aplicativo.

## Segurança

Segredos de servidor, inclusive `service_role`, não entram no aplicativo nem no Git. O arquivo `.env` está ignorado. `.env.example` só documenta os nomes das variáveis e não contém chaves.

Não há persistência clínica, foto real, PDF real nem assinatura jurídica. A publicação na Vercel só ocorre com autorização.

## Próximo passo

A Fase 3 inicia o prontuário eletrônico real, ainda com validação no servidor, RLS e isolamento por clínica.
