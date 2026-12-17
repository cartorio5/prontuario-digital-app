# Fluxo de publicação

Estratégia oficial a partir de 17/12/2026. O acompanhamento do frontend é o endereço fixo da Vercel, no navegador. O Expo Go não é mais a ferramenta de acompanhamento.

## Estado atual

- Repositório local na branch `master`, sem remote.
- Projeto Vercel `prontuario-digital-app` (`prj_cuztrwthLJzAtBkaaihr3lGURDuT`), conta `andregestor`, time `andregestors-projects`.
- Git da Vercel: não conectado.
- O CLI `gh` instalado nesta máquina não é o GitHub CLI. Não há cliente oficial do GitHub disponível.
- A produção atual é `dpl_dSNLyx9Xb3ZuphDnsKnD2pJncZsH`, em https://prontuario-digital-app.vercel.app, com Vercel Authentication.

## Fluxo pretendido

`verificação local → commit → push da branch de produção → build da Vercel → mesmo endereço`

O `buildCommand` em `vercel.json` executa, nesta ordem, TypeScript, ESLint, Jest e o export web. Se uma verificação falha, a Vercel não publica.

Alterações só no disco, ainda sem commit, não disparam deployment.

## Branches

Quando o repositório privado existir e for autorizado:

- `main` alimenta o endereço fixo de produção.
- `develop` gera apenas Preview, também protegido.
- Não promover automaticamente uma branch experimental para o endereço usado com pacientes reais.

A Fase 2 ainda não tem pacientes reais. Mesmo assim, o endereço fixo só muda por push da branch de produção, depois das verificações.

## Autorização necessária

Antes de conectar o Git, o proprietário precisa autorizar a criação de um repositório privado e a conta em que ele ficará. Sem isso não há push nem deployment automático. Não foi criado um segundo projeto Vercel e a proteção de acesso não foi removida.
