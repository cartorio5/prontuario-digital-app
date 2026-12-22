# Plano de fases

## Mapa de progresso (22/12/2026)

| Fase | Nome | Estado |
| --- | --- | --- |
| 1 | Fundação e segurança | **Concluída** |
| **1.5** | Validação da API Autentique (PoC) | **Concluída** — ver `docs/FASE_1_5_VALIDACAO_AUTENTIQUE.md` |
| 2 | Frontend definitivo | **Web concluída e publicada** — ver `docs/FASE_2_AUDITORIA_FINAL.md`. Validação nativa Android e iOS permanece obrigatória antes da distribuição comercial |
| 3 | Prontuário eletrônico | Não iniciada |
| 4 | Fotografias e consentimentos | Não iniciada |
| **4.5** | Consolidação da API Autentique no produto | Não iniciada — OAuth por clínica, tokens no servidor; a PoC 1.5 não substitui esta etapa |
| 5 | Assinaturas e documentos no aplicativo | Não iniciada — usa a conexão da 4.5 |
| 6 | Offline e segurança avançada | Não iniciada |
| 7 | Testes e publicação | Não iniciada |

A Fase 1.5 fica **entre a 1 e a 2** e está concluída como teste. A consolidação de fato da API fica na **Fase 4.5**, depois dos termos (Fase 4) e antes das assinaturas no aplicativo (Fase 5).

## Bloco 01 — Fundação técnica

Estado: executado localmente em 14 de dezembro de 2026.

Entrega: aplicativo Expo, tela inicial, documentação, testes e pastas reservadas. Sem Supabase, sem migration, sem publicação e sem dado clínico.

## Fase 1.5 — Validação Autentique

Estado: **concluída** em 18 de dezembro de 2026 como prova isolada (`scripts/autentique-poc/`). Documento sandbox `ac433456…` com dois signatários assinados. Arquitetura de produto: OAuth por clínica. Sem chave única no aplicativo.

## Bloco 02 — proposta pronta, execução não autorizada

Em 14 de dezembro de 2026 a proposta foi escrita em `docs/PROPOSTA_SUPABASE_BLOCO_02.md`. Nenhum projeto foi criado e nenhuma migration foi aplicada.

A execução continua dependente de aprovação explícita para criar um projeto Supabase novo. O bloco deve:

- confirmar que o projeto não reutiliza banco, chave nem organização de outro sistema;
- configurar Auth e um esboço de papéis por clínica;
- escrever a política de RLS em documento e, se aprovado, a primeira migration vazia de dado clínico, limitada a identidade e vínculo com clínica;
- manter `service_role` fora do aplicativo;
- não abrir cadastro de paciente, foto, termo ou assinatura.

## Blocos seguintes, apenas como ordem

A ordem abaixo não autoriza implementação automática.

1. Cadastro fictício de paciente e responsável, com validação e RLS.
2. Anamnese, evolução e adendo.
3. Procedimentos, produtos e lotes.
4. Odontograma e mapa facial.
5. Fotos em Storage privado e comparação.
6. Termos e aceite.
7. OTP, evidências e assinatura, depois da análise jurídica.
8. PDF, SHA-256, QR e auditoria.
9. Rascunho offline cifrado e sincronização.
10. Preparação de build e lojas, em bloco próprio de publicação.

Cada bloco precisa de critérios de aceite, teste e revisão de segurança antes do próximo.
