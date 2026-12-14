# Requisitos funcionais

Os requisitos do produto estão registrados para não se perderem. A coluna de estado vale para 14 de dezembro de 2026.

| Requisito | Estado |
| --- | --- |
| Abrir uma tela inicial identificando o produto e a fase | Implementado |
| Adaptar a mesma tela a celular e tablet | Implementado |
| Exibir carregamento e erro da preparação local | Implementado |
| Deixar visível que não há prontuário nem servidor | Implementado |
| Cadastrar paciente e responsável legal | Planejado |
| Registrar anamnese e evolução | Planejado |
| Registrar procedimento, produto e lote | Planejado |
| Exibir odontograma e mapa facial | Planejado |
| Anexar fotografia clínica privada e comparar antes/depois | Planejado |
| Personalizar termo, preencher e registrar aceite | Planejado |
| Confirmar identidade por OTP | Planejado |
| Assinar com trilha de evidências | Planejado, após análise jurídica |
| Emitir PDF com SHA-256 e QR verificável | Planejado |
| Mostrar linha do tempo do paciente | Planejado |
| Manter rascunho offline e sincronizar | Planejado, condicionado à criptografia |
| Corrigir registro por adendo, sem apagar o original | Planejado |
| Isolar clínicas e aplicar permissões | Planejado |

## Critérios de aceite do Bloco 01

- O projeto abre como aplicativo Expo com TypeScript e Expo Router.
- A rota inicial não imita um prontuário funcional.
- Largura abaixo de 768 pontos usa uma coluna; a partir de 768, duas.
- O estado de erro oferece uma ação de tentar novamente.
- A pasta de migrations existe e não contém SQL.
- Testes cobrem o layout, o inventário local e os três estados da tela.
- Nenhum segredo de servidor está no código versionado.

## Fora de aceite neste bloco

Fluxos clínicos, login real, publicação nas lojas e qualquer integração com outro sistema clínico.
