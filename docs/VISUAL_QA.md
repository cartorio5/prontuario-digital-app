# QA visual — Clinical Atelier 2.0

A autoavaliação abaixo não substitui a aprovação do proprietário. Notas de 0 a 5. Nenhuma tela recebe 5.

## Bloco 02.8.8 — 17/12/2026

Capturas no navegador local, em `http://localhost:3000/demonstracao`. A faixa preta à direita das fotos de 390 px é a área do painel fora da viewport emulada, não um bloco da tela. Não houve teste no Samsung. Não houve os quatro modos para as 30 telas.

| Tela | Modo visto | Leitura |
| --- | --- | --- |
| Painel | 390 claro e escuro; 1024 e 1366 claros | Título completo no telefone. No desktop largo o texto cabe no cartão; a foto de 1366 corta a janela, não o cartão. |
| Pacientes | 390 escuro | Filtros em linha rolável. A dica de busca ficou só no placeholder. |
| Perfil | 390 escuro | Cabeçalho e estado legíveis. O ícone de pessoa é geométrico e pequeno. |
| Prontuário | 390 claro | Alerta fictício e queixa sem corte no topo. |
| Odontograma | 390 escuro | Coroa, raiz e rolagem horizontal. Sem overflow da página. |
| Mapa facial | 390 escuro, com rolagem | Silhueta esquemática e lista de regiões. Não é anatomia validada. O rosto fica abaixo do aviso. |
| Documento | 390 claro | Página desenhada, sem validade jurídica. Não é um leitor de PDF. |
| Vazio | 390 claro | Estado vazio da lista, com ação para mostrar um exemplo. |

As outras rotas não foram fotografadas neste bloco. Continuam sem aprovação visual.

## Auditoria de 17/12/2026

Nenhuma tela fecha 4 em todas as dimensões. O critério de encerramento pede 4 em cada uma. Traço significa que a dimensão não foi vista, e por isso a tela não está aprovada.

| Tela | Evidência desta auditoria | Leitura |
| --- | --- | --- |
| Painel | Fotografia em 1366×900 | Hierarquia e cor fortes. Responsividade e foco não medidos. |
| Mapa facial | Fotografia em 1366×900, tema escuro | Esquema oval, não ilustração. Acabamento 3. Texto do painel lateral cortado na foto. |
| Odontograma | Fotografia em 1366×900, tema escuro | Arcada com coroa e raiz. Sem overflow do documento nessa largura. Outras larguras não vistas. |
| Documento | Fotografia em 1366×900, tema escuro | Página desenhada, identificada como prévia. Não é um visualizador de PDF. Acabamento 3. |
| Prontuário | Fotografia em 390×844, tema escuro | Alerta e queixa legíveis no topo. A barra inferior não entrou no quadro. |
| Anamnese, termos, histórico, galeria | Fotografias da sessão anterior | Não repetidas nesta auditoria. Continuam sem nota 4 integral. |
| Demais 21 telas | Sem fotografia | Não avaliadas visualmente. Não aprovadas. |

A tabela anterior permanece como registro da rodada de acabamento. Ela não autoriza o encerramento.

Inspeção de 17/12/2026, no navegador local em `http://localhost:3000/demonstracao`:

- As 30 rotas renderizaram texto próprio em 390×844 e em 1280×900. Nenhuma teve overflow horizontal no documento.
- Fotografia da tela: prontuário no telefone, anamnese no telefone e no desktop, termos no desktop, histórico no claro e no escuro, galeria no claro.
- Tema claro e tema escuro foram conferidos recarregando a página com o esquema do sistema. A marca “Prontuário” ficou legível nos dois: texto escuro sobre a barra clara e texto claro sobre a barra `#162421`.
- Odontograma, mapa facial, assinatura, PDF, auditoria e as telas de estado foram lidos no DOM, sem fotografia desta rodada. Essas telas não estão aprovadas visualmente.

| Área | Hierarquia | Clareza | Alinhamento | Tipo | Espaço | Cor | Navegação | Responsivo | Acessibilidade | Consistência | Acabamento |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Painel | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| Pacientes | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 3 | 4 | 4 | 4 |
| Prontuário e registros | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 3 | 4 | 4 | 4 |
| Odontograma | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| Mapa facial | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 3 | 4 | 4 | 3 |
| Fotos, termos e assinatura | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 3 | 4 | 3 | 3 |
| Estados e sistema | 3 | 4 | 3 | 4 | 3 | 4 | 3 | 3 | 4 | 3 | 3 |

Ainda abaixo de 4 em pelo menos um critério: pacientes no telefone, prontuário no telefone, mapa facial, fotografias e assinatura, estados. O Galaxy A30s continua sem medição.
