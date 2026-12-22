# QA visual — Clinical Minimal

A autoavaliação abaixo não substitui a aprovação do proprietário. A identidade vigente é Clinical Minimal.

## Auditoria de 22/12/2026

Inspeção no navegador local em `http://localhost:3000`, com sessão autenticada da conta de ensaio. As 35 telas foram revistas com captura visual. Quando o navegador integrado falhou, a jornada seguiu no Chrome local.

| Superfície | O que foi visto | Resultado |
| --- | --- | --- |
| Entrar, claro e escuro | Campos na cor do tema; formulário com e-mail e senha | Aprovado |
| Recuperar senha, claro e escuro | Aviso de envio desligado | Aprovado |
| Acesso bloqueado | Texto de perfil ausente e botão Sair | Aprovado |
| Sem conexão | Dado clínico fechado; retry devolveu o Início | Aprovado |
| Início, claro e escuro | Nome, clínica, próxima atenção e agenda | Aprovado após o ajuste pontual |
| Pacientes, claro e escuro | Busca, filtros e três fichas | Aprovado |
| Cadastro, ficha, prontuário e registros | Copy Clinical Minimal; nada gravado | Aprovado |
| Procedimentos e materiais | Tabela com deslize lateral em 390 | Aprovado |
| Odontograma e mapa facial | Seleção local; aviso sem dose | Aprovado |
| Documentos, galeria, editor e consentimento | Prévia sem PDF, foto real ou aceite jurídico | Aprovado |
| Assinatura na tela | Traço visível; confirmar, limpar e descartar | Aprovado |
| Assinatura remota, página documental e auditoria | Sem envio, sem PDF e sem tabela real | Aprovado |
| Configurações, claro e escuro | Conta, clínica, tema do aparelho e saída | Aprovado |
| Perfil profissional, mapa e estados | Copy Clinical Minimal | Aprovado |
| Início, 768×1024 | Trilho lateral conferido na consolidação anterior | Aprovado |

Modo escuro: fundo `rgb(18, 20, 22)` e acento `rgb(143, 203, 191)`, iguais aos tokens `#121416` e `#8FCBBF`.

## Limites desta rodada

- Não houve medição em aparelho Android ou iOS.
- Não houve paisagem, texto ampliado nem teclado aberto em todas as telas.
- O preenchimento automático real do Chrome não disparou neste perfil de auditoria, porque não havia senha salva. Os campos preenchidos permaneceram na cor do tema.

## Histórico

As rodadas de 17/12/2026 avaliaram a demonstração isolada em Clinical Atelier. Esse registro permanece no diário. Ele não descreve o aplicativo autenticado atual.
