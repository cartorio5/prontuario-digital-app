# Requisitos funcionais

A coluna de estado vale para 22 de dezembro de 2026, no fechamento da Fase 2. A fonte de comportamento continua sendo `docs/DOCUMENTO_COMPLETO_DO_APLICATIVO.md`.

| Requisito | Estado na Fase 2 |
| --- | --- |
| Entrar com e-mail e senha e abrir a clínica autorizada | Implementado |
| Recuperar senha sem enviar e-mail enquanto o fluxo não estiver ativo | Implementado |
| Bloquear conta sem perfil, inativa, sem clínica ou sem permissão | Implementado; a tela foi vista com interceptação local, sem alterar contas de produção |
| Fechar dado clínico quando a sessão não puder ser validada por falta de rede | Implementado; a tela foi vista ao bloquear só o host do Supabase |
| Proteger as rotas autenticadas | Implementado |
| Mostrar Início, Pacientes, Registro, Documentos e Configurações | Implementado |
| Adaptar celular e tablet, com barra inferior ou lateral | Implementado |
| Listar, buscar e filtrar as três fichas fictícias | Implementado, sem gravação |
| Validar cadastro visual sem enviar ao servidor | Implementado, sem gravação |
| Abrir perfil, alerta fictício, atalhos e linha do tempo | Implementado, só visual |
| Percorrer prontuário, anamnese, histórico e evolução local | Implementado, só visual |
| Mostrar procedimentos, materiais, odontograma e mapa facial | Implementado, só visual |
| Mostrar galeria, antes e depois, termos, editor, consentimento e traço | Implementado, só visual |
| Narrar assinatura remota em quatro passos, sem envio | Implementado, só visual |
| Mostrar página documental e auditoria sem PDF, hash, QR ou tabela real | Implementado, só visual |
| Encerrar a sessão em Configurações | Implementado |
| Cadastrar paciente e responsável legal de verdade | Fase 3 |
| Registrar anamnese e evolução de verdade | Fase 3 |
| Registrar procedimento, produto e lote de verdade | Fase 3 |
| Ligar odontograma e mapa facial ao prontuário real | Fase 3 |
| Anexar fotografia clínica privada e comparar antes/depois | Fase 4 |
| Personalizar termo, preencher e registrar aceite com evidência | Fase 4 |
| Confirmar identidade por OTP | Fase 5, após análise jurídica |
| Assinar com trilha de evidências | Fase 5, após análise jurídica |
| Emitir PDF com SHA-256 e QR verificável | Fase 5 |
| Manter rascunho offline e sincronizar | Fase 6, condicionado à criptografia |
| Corrigir registro por adendo, sem apagar o original | Fase 3 em diante |
| Isolar clínicas e aplicar permissões no dado clínico | Fundação de identidade pronta; dado clínico na Fase 3 |

## Critérios de aceite da Fase 2

- A pessoa autenticada percorre a jornada do documento completo sem sair do desenho.
- Toda ação clínica local declara que nada foi gravado, enviado ou assinado.
- Celular e tablet mudam a navegação pelo lado menor de 768 dp.
- Tema claro e escuro seguem o aparelho.
- Nenhum segredo de servidor entra no aplicativo.

## Fora de aceite nesta fase

Prontuário persistido, foto real, PDF real, OTP, assinatura jurídica, Autentique no aplicativo, offline clínico e publicação nas lojas.
