# Visão do produto

Prontuário Digital é um aplicativo novo, para clínicas de odontologia e harmonização orofacial. Ele será usado em celular e tablet Android e iOS. O profissional registra o atendimento no consultório; o paciente ou responsável acompanha consentimentos e confirmações quando esses fluxos existirem.

Esta visão descreve o produto completo. **Quase nada dela está implementado.** O Bloco 01 entrega apenas a base local e uma tela que declara esse limite.

## Para quem

- Profissionais e equipes da clínica, com permissões diferentes.
- Pacientes e responsáveis legais, nos fluxos de identificação, consentimento e aceite.
- Mais de uma clínica no mesmo produto, com dados isolados.

## O que o produto deve fazer

- Cadastrar pacientes e responsáveis legais.
- Registrar anamnese e evolução clínica.
- Registrar procedimentos, produtos e lotes.
- Mostrar odontograma e mapa facial.
- Guardar fotografias clínicas privadas e permitir comparação antes/depois.
- Oferecer termos de consentimento personalizáveis, preenchimento assistido e aceite.
- Confirmar identidade por OTP e manter trilha de evidências.
- Gerar PDF com hash SHA-256, QR Code verificável e histórico de auditoria.
- Mostrar a linha do tempo do paciente.
- Guardar rascunhos offline e sincronizar com segurança.
- Preservar registros e corrigir por adendo, sem apagar o histórico clínico.
- Isolar clínicas e controlar permissões.

## O que já existe

Uma tela inicial local, com identidade visual provisória, estados de carregamento e erro, e um inventário honesto do que está implementado e do que continua planejado. Nenhum dado de paciente é pedido, exibido ou gravado.

## O que não é promessa deste bloco

- Assinatura desenhada não é assinatura juridicamente validada.
- Não há valor legal configurado para OTP, hash, QR ou trilha de auditoria.
- Não há prontuário de demonstração ligado a um backend.
- Não há modo offline clínico.

## Dependências externas futuras

- Projeto Supabase próprio: PostgreSQL, Auth, Storage privado e Edge Functions.
- Análise jurídica da assinatura eletrônica, do consentimento e da retenção de prontuário.
- Expo Go ou development build para módulos nativos que o Expo Go não incluir.
- Lojas Apple e Google, somente em fase de publicação, fora deste bloco.

## Critério de aceite do produto, quando estiver completo

Um profissional autenticado, numa clínica isolada das demais, consegue evoluir um atendimento fictício de ponta a ponta: identificação, anamnese, procedimento, foto privada, termo, confirmação de identidade, PDF verificável e correção por adendo, inclusive após ficar temporariamente offline. Esse critério **não** é o critério do Bloco 01.
