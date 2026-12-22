# Clinical Minimal

Identidade definitiva do Prontuário Digital. Precisão, calma e leitura clínica. Fundo off-white, petróleo na ação, grafite no modo escuro. Champanhe permanece só como detalhe e nunca como alerta.

Os tokens oficiais estão em `src/constants/theme.ts`. A marca visível usa o lockup `CLINICAL MINIMAL`.

## Cor

| Token | Claro | Escuro |
| --- | --- | --- |
| Fundo | `#F7F8FA` | `#121416` |
| Superfície | `#FFFFFF` | `#1C2024` |
| Superfície muda | `#EEF2F5` | `#181C20` |
| Seleção | `#E7F0EE` | `#24302E` |
| Marca | `#103E3A` | `#8FCBBF` |
| Texto sobre a marca | `#F7F8FA` | `#10211E` |
| Jade | `#18766A` | `#8FCBBF` |
| Sálvia | `#E7F0EE` | `#24302E` |
| Texto | `#17252B` | `#F4F6F8` |
| Texto secundário | `#5B6B76` | `#94A3B8` |
| Borda | `#E2E8F0` | `#2C333A` |
| Champanhe | `#D3B894` | `#C4A574` |
| Sucesso | `#0E5A3A` | `#9DCEB8` |
| Superfície de sucesso | `#E5F2EA` | `#16362C` |
| Atenção | `#7A3E12` | `#F0B089` |
| Superfície de atenção | `#F8EFE4` | `#3A2A22` |
| Perigo | `#8E3B3B` | `#F0C2BC` |
| Informação | `#1F4E5F` | `#B7D4DE` |
| Superfície de informação | `#E7F1F4` | `#1A3038` |

Seleção usa sálvia. Foco e pressionado reduzem a opacidade do controle. Desabilitado fica em 0,6. Somente leitura usa a superfície sálvia. Alerta clínico usa a superfície de atenção.

## Tipo

Na web, Inter na interface e nos títulos. No aparelho, a fonte do sistema. Escala: display 32, título 28, seção 20, corpo 16, apoio 14, rótulo 12.

## Espaço e raio

Escala de 4: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. Tela com 16 a 24 no celular e 24 a 32 no tablet. Seção com 24. Campo com 8 entre rótulo e controle.

Raio de campo 12, cartão 16, modal 22, indicador 8. A pílula fica só em marcas, avatares e filtros.

Toque mínimo 48. Campo 56. Barra 64. Linha 64.

## Sombra

A sombra do cartão é leve (`opacity` 0,06). A separação principal continua sendo superfície, borda e troca de fundo. O bloco de cor plena da ação principal usa a marca.

## Ícones

`AppIcon` usa `expo-symbols` (SF Symbols no iOS, Material no Android e na web). `ClinicIcon` permanece como marca geométrica auxiliar.

## Componentes que se repetem

- Lockup de marca com monograma, nome e `CLINICAL MINIMAL`.
- Cartão de superfície, selo de status, campo, botão principal e ação calma em jade.
- Busca com rótulo visível e filtros em faixa horizontal.
- Linha de pessoa, linha do tempo, tabela clínica e estados de carregamento, vazio e erro.
- Aviso de demonstração: `Demonstração visual. Dados fictícios, sem gravação e sem validade jurídica.`

## Layout

Celular: uma coluna e barra inferior com cinco destinos. Tablet: lado menor com pelo menos 768 dp, barra lateral de 232 dp e miolo em colunas quando a tela pede. O tema segue o aparelho. Não há interruptor próprio.

## Auditoria de 22/12/2026

A paleta de `theme.ts` é a Clinical Minimal. O overflow horizontal de filtros, tabelas e odontograma foi contido. A barra lateral do tablet deixou de crescer além de 232 dp. Documentos antigos que ainda descreviam Clinical Atelier foram alinhados a este sistema. Não houve novo redesign.
