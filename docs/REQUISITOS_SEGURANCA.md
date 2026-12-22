# Requisitos de segurança

Estado conferido em 22 de dezembro de 2026, no fechamento da Fase 2.

## Já aplicado

- O aplicativo usa só a URL e a chave publicável do projeto exclusivo. `src/lib/supabase/public-config.ts` recusa `sb_secret_` e `service_role`.
- `.env` e variantes locais estão no `.gitignore`. `.env.example` não tem segredo.
- Login, sessão e vínculo com a clínica são validados no servidor. Papéis aceitos: administrador, profissional e funcionário.
- `Stack.Protected` impede abrir a área autenticada sem sessão autorizada.
- A sessão nativa usa SecureStore com `WHEN_UNLOCKED_THIS_DEVICE_ONLY`. Na web de desenvolvimento a sessão fica no armazenamento local do navegador.
- Cadastro público está desligado. Recuperação de senha não envia e-mail (`PASSWORD_RECOVERY_READY = false`).
- As telas clínicas da Fase 2 usam dados fictícios e declaram que nada é gravado.
- A prova Autentique fica em `scripts/autentique-poc/`. O aplicativo não importa token, e-mail nem WhatsApp dessa prova.
- Não há bucket clínico, foto real nem persistência de prontuário.

## Obrigatório antes de dados reais

- RLS em todas as tabelas clínicas, com clínica e usuário autenticado. `auth.uid()` sozinho não basta quando o dado é multi-clínica.
- A chave publicável só no cliente. `service_role` apenas em ambiente de servidor.
- Validação de entrada no servidor, com esquema explícito, em toda operação sensível.
- Storage privado para fotografia, termo e PDF. URL pública permanente não é aceitável para imagem clínica.
- Retorno mínimo de campos. Lista de pacientes não traz anamnese, foto nem documento.
- Rascunho offline somente depois de definir cifra, onde a chave fica e como ela é destruída no logout.
- Trilha de auditoria append-only. Correção clínica por adendo, não por substituição silenciosa.
- Registro de consentimento com versão do termo, momento, identificador e evidência de quem aceitou.

## LGPD e assinatura

Prontuário, foto facial e documento de identidade são dados pessoais sensíveis. A base legal, o tempo de retenção, o acesso do titular e o contrato com operadores ainda precisam de definição jurídica.

Assinatura desenhada na tela, OTP e hash SHA-256 **não** estão implementados como efeito jurídico. A validade depende do meio de identificação, da evidência conservada e da revisão jurídica.

A Fase 1.5 comprovou a API Autentique em prova isolada. Isso não autoriza chave única no aplicativo. A consolidação de produto fica na Fase 4.5, com OAuth por clínica.

## Riscos atuais

- A web de desenvolvimento guarda a sessão no armazenamento local do navegador. O aparelho nativo usa o cofre do sistema.
- Não há emulador local nesta máquina; um defeito exclusivo de aparelho pode passar da Fase 2.
- Variáveis de servidor podem existir no `.env` local. Elas não devem ser lidas pelo código de `src` nem versionadas.
- Instalar módulos nativos além do Expo Go exigirá development build. Isso não autoriza antecipar armazenamento clínico.

## Critério de aceite de segurança da Fase 2

Nenhum arquivo versionado contém segredo. A interface não simula proteção, assinatura, hash ou QR que o código não tem. A autenticação, a sessão, o vínculo com a clínica e a proteção das rotas permanecem intactos.
