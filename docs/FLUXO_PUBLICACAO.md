# Fluxo de publicação

Estratégia oficial a partir de 17/12/2026. O acompanhamento do frontend é o endereço fixo da Vercel, no navegador. O Expo Go não é mais a ferramenta de acompanhamento.

## Estado atual

- Repositório local na branch `main`, com remote `origin` em `https://github.com/cartorio5/prontuario-digital-app.git`.
- Último commit da `main`: `c6b171c`. A Fase 2 ainda está só na cópia de trabalho.
- Projeto Vercel `prontuario-digital-app` (`prj_cuztrwthLJzAtBkaaihr3lGURDuT`), conta `andregestor`, time `andregestors-projects`.
- A produção citada no fluxo de 17/12/2026 é `dpl_dSNLyx9Xb3ZuphDnsKnD2pJncZsH`, em https://prontuario-digital-app.vercel.app, com Vercel Authentication.
- A Fase 2 web está pronta para publicação. Commit, push e novo deployment continuam bloqueados até autorização explícita.

## Fluxo pretendido

`verificação local → commit → push da branch de produção → build da Vercel → mesmo endereço`

O `buildCommand` em `vercel.json` executa, nesta ordem, TypeScript, ESLint, Jest e o export web. Se uma verificação falha, a Vercel não publica.

Alterações só no disco, ainda sem commit, não disparam deployment.

## Branches

Com o repositório já existente:

- `main` alimenta o endereço fixo de produção, depois da autorização de push.
- `develop` gera apenas Preview, também protegido, se essa branch for criada.
- Não promover automaticamente uma branch experimental para o endereço usado com pacientes reais.

A Fase 2 ainda não tem pacientes reais. Mesmo assim, o endereço fixo só muda por push da branch de produção, depois das verificações.

## Autorização necessária

O remote já existe. Commit, push e publicação continuam dependendo de autorização explícita do proprietário. Sem isso a produção não muda. Não foi criado um segundo projeto Vercel e a proteção de acesso não foi removida.
