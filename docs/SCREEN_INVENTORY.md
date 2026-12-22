# Inventário das telas

A experiência principal é o aplicativo autenticado. `/demonstracao` redireciona para `/`. `/atelier` é prévia interna e, sem sessão, volta para Entrar.

Os dados clínicos continuam fictícios. A sessão, o vínculo com a clínica e a saída são reais.

## Acesso

| Tela | Rota | Função |
| --- | --- | --- |
| Entrar | `/entrar` | Login real |
| Recuperar senha | `/recuperar-senha` | Pedido local; o envio de e-mail permanece desligado |
| Acesso bloqueado | `/acesso-bloqueado` | Conta sem perfil, inativa, sem clínica ou sem permissão |
| Sem conexão | `/indisponivel` | Dado clínico fechado até a validação no servidor |

## Aplicativo autenticado

| Tela | Rota | Entrada |
| --- | --- | --- |
| Início | `/` | Barra principal |
| Pacientes | `/pacientes` | Barra principal |
| Cadastro | `/pacientes/novo` | Lista |
| Perfil do paciente | `/pacientes/ficha` | Lista, agenda ou próxima atenção |
| Prontuário | `/registro` | Barra principal |
| Anamnese | `/registro/anamnese` | Prontuário ou perfil |
| Histórico | `/registro/historico` | Prontuário |
| Evolução | `/registro/evolucao` | Prontuário |
| Procedimentos | `/registro/procedimentos` | Prontuário |
| Materiais | `/registro/materiais` | Prontuário |
| Odontograma | `/registro/odontograma` | Prontuário ou perfil |
| Mapa facial | `/registro/mapa-facial` | Prontuário ou perfil |
| Termos | `/documentos` | Barra principal |
| Galeria | `/documentos/galeria` | Documentos ou perfil |
| Antes e depois | `/documentos/antes-depois` | Galeria ou documentos |
| Editor | `/documentos/editor` | Termos |
| Consentimento | `/documentos/consentimento` | Termos |
| Assinatura na tela | `/documentos/assinatura` | Consentimento |
| Assinatura remota | `/documentos/assinatura-remota` | Documentos |
| Página documental | `/documentos/pdf` | Documentos |
| Auditoria | `/documentos/auditoria` | Documentos |
| Configurações | `/configuracoes` | Barra principal |
| Perfil profissional | `/configuracoes/perfil` | Configurações |
| Mapa dos módulos | `/mapa` | Início ou configurações |

## Estados

| Tela | Rota |
| --- | --- |
| Login visual | `/estados/acesso` |
| Carregamento | `/estados/carregamento` |
| Vazio | `/estados/vazio` |
| Erro | `/estados/erro` |
| Confirmação | `/estados/confirmacao` |
| Busca | `/estados/busca` |
| Formulário | `/estados/formulario` |

## Contagem

- Telas de acesso: 4
- Telas autenticadas de produto: 24
- Estados: 7
- Total previsto e implementado: 35
- Prévia interna: `/atelier`
- Redirecionamento: `/demonstracao` → `/`

## Auditoria de 22/12/2026

As 35 telas de produto foram revistas no navegador local, com captura visual. Acesso bloqueado foi aberto por interceptação local da leitura de perfil, sem alterar contas de produção. Sem conexão foi aberto ao bloquear só o host do Supabase. Sem o estado próprio, as duas rotas continuam voltando para Entrar. O traço da assinatura foi desenhado, confirmado, limpo e descartado só nesta tela.
