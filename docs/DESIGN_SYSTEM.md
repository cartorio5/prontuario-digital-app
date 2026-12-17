# Clinical Atelier 2.0

Identidade do Prontuário Digital para odontologia e harmonização orofacial. Precisão, calma e leitura clínica. O champanhe é acento, nunca alerta.

## Cor

| Token | Claro | Escuro |
| --- | --- | --- |
| Fundo | `#F7F6F1` | `#0C1614` |
| Superfície | `#FFFFFF` | `#162421` |
| Superfície muda | `#F0F4F0` | `#12201C` |
| Marca | `#103E3A` | `#8FCBBF` |
| Jade | `#18766A` | `#8FCBBF` |
| Sálvia | `#DDE9E1` | `#243833` |
| Texto | `#192925` | `#F4F1EA` |
| Texto secundário | `#5C6E68` | `#A8B7B1` |
| Borda | `#DFE7E2` | `#314843` |
| Champanhe | `#D3B894` | `#C4A574` |
| Sucesso | `#0E5A3A` | `#9DCEB8` |
| Atenção | `#7A3E12` | `#F0B089` |
| Perigo | `#8E3B3B` | `#F0C2BC` |
| Informação | `#1F4E5F` | `#B7D4DE` |

O pedido `#657670` no marfim fica abaixo de 4,5:1. O token secundário permanece `#5C6E68`.

Seleção usa sálvia. Foco e pressionado escurecem a marca. Desabilitado reduz a opacidade do controle para 0,6. Somente leitura usa a superfície sálvia.

## Tipo

Na web, Inter para interface e Source Serif 4 para títulos. No aparelho, a fonte do sistema e a serifada disponível. Escala: título de página 28–32, seção 20, corpo 16, apoio 14, rótulo 12.

## Espaço e raio

Escala de 4: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. Tela com 16 no celular e 24 no desktop. Seção com 24. Campo com 8 entre rótulo e controle.

Raio de campo 12, cartão 16, modal 22, indicador 8. A pílula fica só em marcas e filtros.

## Sombra

Preferir troca de superfície e borda a sombra. O bloco de marca do painel é a única área de cor plena.

## Vistas clínicas

Os contratos ficam em `src/features/clinical/models.ts`. As vistas em `src/components/clinical` recebem esses modelos e não importam fixtures. A demonstração monta os modelos em `src/features/demonstracao/presenters.ts`. As marcas geométricas de `ClinicIcon` são o conjunto de ícones comum a Android, iOS e web.

## Auditoria de 17/12/2026

Os tokens de `src/constants/theme.ts` são a paleta usada pelas telas. Não há cores hexadecimais soltas fora desse arquivo. A demonstração, porém, repete larguras próprias (248, 180, 148, 220) e não usa os componentes de `src/components/ui`, salvo o selo de status e o esqueleto. O foco visível existe no campo de login. Os controles da demonstração não desenham anel de foco. Não há conjunto de ícones: `expo-symbols` está instalado e não é importado. O tema web segue o esquema do sistema na carga da página. Sombras continuam fora do sistema, de propósito. Novas telas clínicas podem nascer desses tokens, mas não devem copiar os arquivos de demonstração como se fossem o sistema.
