# Inventário das telas de demonstração

## Bloco 02.8.8

As fixtures saíram das telas. Só `src/features/demonstracao/presenters.ts` as importa. As vistas em `src/components/clinical` recebem modelos de `src/features/clinical/models.ts`.

Reutilizáveis na Fase 3, quando houver dados reais: painel, lista, perfil, prontuário, odontograma, mapa facial, galeria, termos, documento e assinatura na tela. As outras rotas continuam como composição da demonstração e ainda não têm o mesmo contrato.

Nenhuma tela está visualmente encerrada.

As 30 rotas continuam em `src/features/demonstracao/catalog.ts`. A navegação principal está em `PRIMARY_NAV`.

| Tela | Rota | Entrada |
| --- | --- | --- |
| Painel | `/demonstracao` | Barra principal |
| Pacientes | `/demonstracao/pacientes` | Barra principal |
| Cadastro | `/demonstracao/paciente-novo` | Lista |
| Perfil | `/demonstracao/paciente` | Lista ou painel |
| Configurações | `/demonstracao/configuracoes` | Sistema |
| Perfil profissional | `/demonstracao/perfil` | Sistema |
| Prontuário | `/demonstracao/prontuario` | Registro |
| Anamnese | `/demonstracao/anamnese` | Prontuário |
| Histórico | `/demonstracao/historico` | Prontuário |
| Evolução | `/demonstracao/evolucao` | Prontuário |
| Procedimentos | `/demonstracao/procedimentos` | Prontuário |
| Materiais | `/demonstracao/materiais` | Prontuário |
| Odontograma | `/demonstracao/odontograma` | Registro |
| Mapa facial | `/demonstracao/mapa-facial` | Registro |
| Galeria | `/demonstracao/galeria` | Documentação |
| Antes e depois | `/demonstracao/antes-depois` | Galeria |
| Termos | `/demonstracao/termos` | Documentação |
| Editor | `/demonstracao/termo-editor` | Termos |
| Consentimento | `/demonstracao/consentimento` | Termos |
| Assinatura | `/demonstracao/assinatura` | Termos |
| Assinatura remota | `/demonstracao/assinatura-remota` | Termos |
| PDF | `/demonstracao/pdf` | Termos |
| Auditoria | `/demonstracao/auditoria` | Termos |
| Login visual | `/demonstracao/acesso` | Mais |
| Carregamento | `/demonstracao/carregamento` | Mais |
| Vazio | `/demonstracao/vazio` | Mais |
| Erro | `/demonstracao/erro` | Mais |
| Confirmação | `/demonstracao/confirmacao` | Mais |
| Busca | `/demonstracao/busca` | Mais |
| Formulário | `/demonstracao/formulario` | Mais |

O mapa `/demonstracao/mapa` não é uma das 30 telas. Ele só organiza o que não cabe na barra.

## Auditoria de 17/12/2026

As 30 entradas existem em `DEMO_DESTINATIONS` e têm função em `render-screen.tsx`. A rota real é uma só, `src/app/demonstracao/[tela].tsx`, mais o índice. Não existem 30 arquivos de tela. A sessão autenticada não possui essas rotas. Fotografadas nesta auditoria: painel, mapa facial, odontograma, documento e prontuário em 390×844. Fotografadas na sessão anterior e não repetidas agora: anamnese, termos, histórico e galeria. As outras 21 não têm fotografia e não entram como aprovadas.
