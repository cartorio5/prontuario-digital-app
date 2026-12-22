# Fluxo de publicação

Estratégia oficial a partir de 17/12/2026. O acompanhamento do frontend é o endereço fixo da Vercel, no navegador. O Expo Go não é mais a ferramenta de acompanhamento.

## Estado atual

- Repositório na branch `main`, com remote `origin` em `https://github.com/cartorio5/prontuario-digital-app.git`.
- Commit da entrega web da Fase 2: `2c7b88436b55ddc1ea4177be79f424f4a60acf98`.
- Projeto Vercel `prontuario-digital-app`, time `acimi`, ligado ao repositório GitHub `cartorio5/prontuario-digital-app`. A branch de produção é `main`.
- Produção atual: deployment `dpl_5MUQryQkfV1Upr4FeowejuZJSvk7`, Ready, em https://prontuario-digital-app.vercel.app, clonado do commit `2c7b884`.
- Rollback imediato: commit `c6b171c73f4af7126d85d0ac28871328307ce86c` e deployment `dpl_27N87mo41CrL88JTZeQimmeLyjXc`.
- A Fase 2 web está concluída e publicada. A Fase 3 não foi iniciada.
- A validação nativa Android e iOS permanece obrigatória antes da distribuição comercial.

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

Commit, push e publicação dependem de autorização explícita do proprietário. A publicação de 22/12/2026 ocorreu depois dessa autorização. As configurações de ambiente, autenticação e proteção do deployment existentes foram preservadas. Não foi criado um segundo projeto Vercel.
