# Navegação da demonstração

A demonstração não repete as 30 telas na barra principal. As telas filhas abrem no fluxo.

## Desktop

Barra lateral de 248 dp, com cinco grupos:

- Visão geral: Painel.
- Pacientes: Lista. Cadastro e perfil abrem a partir da lista.
- Registro clínico: Prontuário, Odontograma e Mapa facial. Anamnese, histórico, evolução, procedimentos e materiais abrem no prontuário.
- Documentação: Fotografias e Termos. Comparação, editor, consentimento, assinatura, PDF e auditoria abrem nos documentos.
- Sistema: Configurações e perfil profissional.

O item ativo leva um traço em verde-petróleo e fundo sálvia. Fechar a demonstração fica no pé da barra.

## Celular

Barra inferior com Painel, Pacientes, Registro, Documentos e Mais. Mais abre o mapa das telas que não cabem na barra, inclusive estados. Telas filhas têm Voltar.

A barra inferior não aparece quando a largura disponível chega ao layout de tablet ou passa de 1100 dp.

## Aplicativo real

A sessão autenticada continua só com Início e Configurações. A demonstração não entra nessa barra.

## Auditoria de 17/12/2026

O layout autenticado declara `Tabs.Screen` para cada destino visível. Hoje são só `index` e `configuracoes`. Destinos clínicos existem na lista e estão desligados. Não há arquivos de rota para eles. A demonstração fica fora dos grupos protegidos e, sem a flag de preview e fora de desenvolvimento, redireciona para `/entrar`. A barra larga foi vista em 1366×900. A largura 390×844 foi vista só no topo do prontuário. As outras larguras pedidas, a paisagem, o texto ampliado e o teclado não foram exercitados. O aparelho físico não foi usado.
