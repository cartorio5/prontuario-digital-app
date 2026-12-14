# Plano de fases

## Bloco 01 — Fundação técnica

Estado: executado localmente em 14 de dezembro de 2026.

Entrega: aplicativo Expo, tela inicial, documentação, testes e pastas reservadas. Sem Supabase, sem migration, sem publicação e sem dado clínico.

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
