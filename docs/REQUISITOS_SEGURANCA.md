# Requisitos de segurança

## Já aplicado

- O aplicativo não contém `service_role`, senha, token nem chave de serviço.
- `.env` e variantes locais estão no `.gitignore`. `.env.example` não tem segredo.
- A tela não coleta dado de paciente e não declara criptografia.
- Não há bucket, público ou privado.
- Não há migration remota nem cliente Supabase.
- A leitura local falha de forma explícita se versão ou plataforma vierem vazias. A mensagem mostrada ao usuário é fixa; o detalhe técnico vai ao console.

## Obrigatório antes de dados reais

- Projeto Supabase exclusivo deste produto, sem reutilizar banco, chave ou ambiente de outro sistema.
- RLS em todas as tabelas, com clínica e usuário autenticado. `auth.uid()` sozinho não basta quando o dado é multi-clínica.
- A chave anon/publicável, quando existir, só no cliente. `service_role` apenas em Edge Functions ou ambiente de servidor.
- Validação de entrada no servidor, com esquema explícito, em toda operação sensível.
- Storage privado para fotografia, termo e PDF. URL pública permanente não é aceitável para imagem clínica.
- Retorno mínimo de campos. Lista de pacientes não traz anamnese, foto nem documento.
- Sessão verificada no servidor nas rotas protegidas.
- Rascunho offline somente depois de definir cifra, onde a chave fica e como ela é destruída no logout.
- Trilha de auditoria append-only. Correção clínica por adendo, não por substituição silenciosa.
- Registro de consentimento com versão do termo, momento, identificador e evidência de quem aceitou.

## LGPD e assinatura

Prontuário, foto facial e documento de identidade são dados pessoais sensíveis. A base legal, o tempo de retenção, o acesso do titular e o contrato com operadores ainda precisam de definição jurídica. Isso não foi feito.

Assinatura desenhada na tela, OTP e hash SHA-256 **não** estão implementados e não devem ser apresentados como assinatura válida. A validade jurídica depende do meio de identificação, da evidência conservada e da revisão jurídica. O produto só poderá afirmar esse efeito depois dessa análise.

QR Code e hash, quando existirem, precisam de um verificador que não exponha o documento clínico a quem apenas lê o código.

## Riscos atuais

- O ícone placeholder não é risco de dado, mas não deve ir para loja como marca final.
- Não há emulador local; um defeito exclusivo de aparelho pode passar desta fundação.
- Instalar módulos nativos além do Expo Go exigirá development build. Isso não autoriza antecipar armazenamento clínico.

## Critério de aceite de segurança deste bloco

Nenhum arquivo versionado contém segredo, e a interface não simula proteção que o código não tem.
