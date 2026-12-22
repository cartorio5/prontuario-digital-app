# Navegação

## Acesso

Quem não está autenticado vê Entrar e Recuperar senha. Conta bloqueada vai para Acesso bloqueado. Falha de rede na validação da sessão vai para Sem conexão. As rotas clínicas não abrem sem sessão autorizada.

## Aplicativo autenticado

Cinco destinos fixos:

1. Início — `/`
2. Pacientes — `/pacientes`
3. Registro — `/registro`
4. Documentos — `/documentos`
5. Configurações — `/configuracoes`

No celular, barra inferior com esses cinco nomes. No tablet, a mesma lista vira barra lateral de 232 dp, com a marca. O item ativo usa fundo sálvia, traço da marca e rótulo na cor da marca.

Telas filhas não entram na barra. Abrem no fluxo e têm Voltar. Cada área da barra guarda a primeira tela daquele grupo.

## Mapa

`/mapa` lista Consultório, Prontuário, Documentos e Estados. No celular, o que não cabe na barra se alcança por esse mapa ou pelos links da própria tela.

## Demonstração antiga

`/demonstracao` redireciona para `/`. A sessão autenticada não usa mais o catálogo isolado como experiência principal.

## Auditoria de 22/12/2026

O layout autenticado declara `Tabs.Screen` para os cinco destinos, o mapa e os estados. A barra inferior foi vista em 320 e 390. A barra lateral de 232 dp foi vista em 768×1024. Sem sessão, `/pacientes`, `/atelier`, `/acesso-bloqueado` e `/indisponivel` voltaram para `/entrar`. O logout em Configurações encerrou a sessão e abriu Entrar.
