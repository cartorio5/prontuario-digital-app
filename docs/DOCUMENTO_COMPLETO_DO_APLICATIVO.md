# Prontuário Digital — documento completo do aplicativo

Data: 22/12/2026.  
Autor da consolidação: Grok 4.7.  
Uso: enviar este arquivo a outra inteligência artificial. Ela deve ler o produto inteiro, olhar uma referência visual de frontend e devolver um prompt. Esse prompt volta para implementação e publicação.

Este texto descreve o aplicativo como ele existe hoje: o que cada tela faz, o que a pessoa vê, o que já é real, o que ainda é só visual e o que o frontend **não** pode inventar.

---

## 0. Como a outra IA deve usar este documento

1. Tratar este arquivo como a fonte do produto. Não copiar outro prontuário, outro design system nem outro fluxo.
2. Usar a referência visual só para acabamento: hierarquia, ritmo, densidade, qualidade de tela. Não trocar a identidade Clinical Minimal.
3. Devolver um prompt de frontend, em português, pronto para ser aplicado no aplicativo existente.
4. O prompt deve pedir a mesma navegação, as mesmas telas, os mesmos textos de exemplo e os mesmos avisos.
5. O prompt **não** deve pedir banco novo, login novo, foto real, PDF real, assinatura jurídica, OTP, Autentique, offline clínico nem publicação em loja.

Critério de pronto do frontend: uma pessoa autenticada consegue, sem instrução externa, sair de Entrar, reconhecer o consultório de exemplo, abrir a ficha, percorrer registro e documentos, entender que nada clínico foi gravado e sair em Configurações. Isso vale no celular (~390 dp) e no tablet (lado menor ≥ 768 dp), nos modos claro e escuro.

---

## 1. O que o produto é

**Nome:** Prontuário Digital.  
**Versão:** 0.1.0.  
**Área:** odontologia e harmonização orofacial.  
**Identidade:** Clinical Minimal. Precisão, calma e leitura clínica.  
**Público principal agora:** equipe da clínica já autenticada.  
**Aparelhos:** celular e tablet, Android e iOS. Também abre no navegador.

O profissional usa o aplicativo no consultório. Paciente e responsável legal ainda **não** têm área própria. Quando existirem, entram só para identificar, ler termo e confirmar.

O produto completo, no futuro, cobre o atendimento de ponta a ponta: identificação, anamnese, procedimento, foto privada, termo, confirmação de identidade, documento verificável e correção por adendo, inclusive depois de uma queda breve de rede. Esse destino explica por que cada tela existe. **Hoje o miolo clínico ainda é demonstração visual.**

### Para quem

| Pessoa | O que faz agora |
| --- | --- |
| Administrador, profissional, funcionário | Entra com e-mail e senha, vê a clínica da sessão e percorre as telas |
| Conta sem perfil, inativa, sem clínica ou sem permissão | Cai em Acesso bloqueado |
| Paciente ou responsável | Ainda não entra no aplicativo |
| Mais de uma clínica | A sessão fica numa clínica. A troca ainda não existe. A tela avisa isso |

### O que já é real

- Login com e-mail e senha.
- Sessão e vínculo com a clínica, lidos no servidor.
- Bloqueio de conta sem autorização.
- Tela de sem conexão: dado clínico não abre a partir do aparelho.
- Configurações da conta autenticada e saída da sessão.
- Publicação web de teste em `https://prontuario-digital-app.vercel.app`.

### O que ainda é só visual

Pacientes, prontuário, anamnese, evolução, procedimentos, materiais, odontograma, mapa facial, galeria, termos, consentimento, assinatura, página documental e auditoria usam dados fictícios. A tela diz isso. Nada do que a pessoa digita nessas fichas é gravado.

### O que o aplicativo não faz, e o prompt não deve inventar

- Não grava paciente, anamnese, evolução, procedimento, lote, foto ou termo.
- Não envia e-mail, SMS, OTP nem link de assinatura.
- Não abre arquivo PDF, não calcula hash e não mostra QR verificável.
- Não trata traço na tela como assinatura válida.
- Não mostra fotografia clínica real. Os espaços de imagem são painéis de cor e legenda.
- Não oferece prontuário offline.
- Não troca de clínica.
- Não publica horário, não cobra e não controla estoque.
- Não tem cadastro público.
- Recuperação de senha ainda não envia e-mail.

---

## 2. Estado do projeto em 21/12/2026

| Fase | Nome | Estado |
| --- | --- | --- |
| 1 | Fundação e segurança | Concluída |
| 1.5 | Validação da API Autentique (prova isolada) | Concluída |
| 2 | Frontend definitivo | Consolidada para aprovação do proprietário |
| 3 | Prontuário eletrônico real | Não iniciada |
| 4 | Fotografias e consentimentos | Não iniciada |
| 4.5 | Consolidação da Autentique no produto | Não iniciada |
| 5 | Assinaturas e documentos no aplicativo | Não iniciada |
| 6 | Offline e segurança avançada | Não iniciada |
| 7 | Testes e publicação | Não iniciada |

A Fase 2 pede o frontend definitivo: a experiência inteira, navegável, com qualidade visual de produto clínico. A auditoria de 22/12/2026 consolidou o aplicativo autenticado em Clinical Minimal. A medição em aparelho nativo e o aceite do proprietário continuam fora desta máquina.

O endereço de acompanhamento é o navegador, não o Expo Go.

Há alterações locais ainda sem commit. A Vercel publica o último commit da `main`. O documento descreve o aplicativo do código atual, inclusive as rotas autenticadas já ligadas.

---

## 3. Tecnologia, só o necessário para o frontend

- Expo SDK 58, React Native, TypeScript, Expo Router.
- Rotas em `src/app/`. Componentes, fora dessa pasta.
- Tema claro e escuro seguem o aparelho. Não há interruptor próprio.
- Login real usa o projeto Supabase exclusivo do Prontuário Digital. O frontend só pode usar URL e chave publicável. Nunca `service_role`, nunca `sb_secret_`.
- Gerenciador: pnpm. Servidor local: porta 3000.

A outra IA não precisa redesenhar a arquitetura. Precisa descrever a experiência.

---

## 4. Princípios da experiência

- Mobile primeiro. A mesma informação cabe no celular e ganha colunas no tablet.
- Leitura clínica antes de decoração. Título, queixa, alerta e próximo passo aparecem cedo.
- Uma ação principal por tela. Ações secundárias são links calmos, na cor jade.
- Toda lista clínica tem quatro estados: pronto, carregando, vazio e erro. O erro oferece tentar de novo.
- Alerta clínico usa superfície de atenção (argila), nunca dourado.
- Seleção usa sálvia. Item ativo na navegação usa fundo sálvia e traço verde-petróleo.
- Texto curto, em português do Brasil. Datas `dd/mm/aaaa`. Horários com ponto médio: `18/12/2026 · 09:30`.
- Acessibilidade: botões com nome, abas com estado selecionado, alerta de formulário anunciado.
- Toque mínimo confortável, cerca de 48 dp na barra e 40 dp nos filtros.
- Sombra quase não existe. Separação vem de superfície, borda e troca de fundo. O único bloco de cor plena é a faixa de marca do painel.
- Tablet: lado menor com pelo menos 768 dp. Celular deitado continua celular.

---

## 5. Identidade visual — Clinical Minimal

### Cores

| Papel | Claro | Escuro |
| --- | --- | --- |
| Fundo | `#F7F8FA` | `#121416` |
| Superfície | `#FFFFFF` | `#1C2024` |
| Superfície muda | `#EEF2F5` | `#181C20` |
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

Champanhe é detalhe, nunca alerta. Foco e pressionado reduzem a opacidade do controle. Controle desabilitado fica com opacidade 0,6. Somente leitura usa superfície sálvia.

### Tipo

Na web: Inter na interface e nos títulos. No aparelho: fonte do sistema.

| Uso | Tamanho |
| --- | --- |
| Título de página | 28 a 32 |
| Título de marca no painel | até 34 |
| Seção | 20 |
| Corpo | 16 |
| Apoio e meta | 13 a 14 |
| Rótulo e sobrancelha | 12 a 13 |

### Espaço e forma

Escala de 4 dp: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.

- Margem da tela: 16 no celular, 24 no desktop.
- Espaço entre seções: 24.
- Espaço entre rótulo e campo: 8.
- Raio do campo: 12. Cartão: 16. Modal: 22. Indicador: 8.
- Pílula só em marcas, avatares e filtros.
- Largura máxima do conteúdo: 640 no celular e 1040 no tablet.

### Ícones

Ícones de interface via `expo-symbols`. Marcas geométricas auxiliares: pessoa, prontuário, calendário, documento e alerta.

### Componentes que se repetem

- **Faixa de marca:** fundo da marca, texto claro, saudação e resumo.
- **Cartão de superfície:** fundo branco, borda suave, raio 16. Variante de atenção para alergia e alerta.
- **Selo de status:** pílula neutra, sucesso, atenção ou perigo.
- **Campo:** rótulo, controle, erro, dica.
- **Botão principal:** fundo da marca, texto claro, estado ocupado no gerúndio.
- **Ação calma:** texto jade, sem fundo.
- **Busca** com rótulo visível.
- **Filtros** em faixa horizontal. O ativo usa fundo da marca e texto claro.
- **Linha de pessoa:** ícone, nome, foco, horário, selo. Altura mínima 64.
- **Linha do tempo:** fio jade, data, texto.
- **Tabela clínica:** rola na horizontal no celular.
- **Estados:** esqueleto, vazio, erro com tentar novamente.
- **Marca de demonstração:** `Demonstração visual. Dados fictícios, sem gravação e sem validade jurídica.`

---

## 6. Acesso e sessão

Quem não está autorizado não vê pacientes, prontuário nem documentos.

### Entrar — `/entrar`

Título: **Entrar**.  
Subtítulo: **Acesso restrito à equipe da clínica.**

Campos: E-mail e Senha. A senha é oculta. Enter no campo de senha envia.

Validação antes do pedido:

- E-mail inválido ou acima de 254 caracteres: `Informe um e-mail válido.`
- Senha em branco: `Informe a senha.`

Durante o envio, os campos travam, a senha some e o botão fica ocupado. Um segundo toque é ignorado.

Resultados:

- Credencial recusada: `E-mail ou senha incorretos.` A frase é genérica.
- Sem rede: `Sem conexão. Não foi possível entrar.`
- Sucesso: abre o Início da clínica autorizada.

Links e notas:

- **Recuperar senha**
- `O cadastro público não está disponível.`

### Recuperar senha — `/recuperar-senha`

Título: **Recuperar senha**.  
Subtítulo: `Este pedido ainda não envia e-mail nem lê token de endereço.`  
Botão: **Preparar recuperação**.  
Se o e-mail for inválido, usa a mesma frase do login.  
Enquanto o envio não existir: `A recuperação de senha ainda não está ativa. Falta confirmar o envio do e-mail, o endereço de retorno e a abertura do link no aplicativo.`  
Link: **Voltar para entrar**.

### Acesso bloqueado — `/acesso-bloqueado`

Título: **Acesso bloqueado**. Uma frase e o botão **Sair**.

| Motivo | Frase |
| --- | --- |
| Sem perfil | Sua conta ainda não tem um perfil autorizado. |
| Perfil inativo | Seu acesso está desativado. |
| Sem clínica | Sua conta não tem uma clínica ativa. |
| Clínica não autorizada | Você não tem acesso a esta clínica. |

Papéis aceitos: Administrador, Profissional, Funcionário.

### Sem conexão — `/indisponivel`

Título: **Sem conexão**.  
Subtítulo: `Os dados clínicos ficam indisponíveis até a validação no servidor. Nada foi aberto a partir do aparelho.`  
Ações: **Tentar novamente** e **Sair**.

### Espera da sessão

Enquanto o aplicativo confirma a sessão, uma cobertura mostra: `Confirmando a sessão e o vínculo com a clínica.`

Se faltar a configuração pública do Supabase, a cobertura mostra o erro de configuração e o aplicativo não abre.

### Cabeçalho da sessão

No Início e em Configurações: nome de exibição, nome da clínica e papel. Se houver mais de uma clínica: `Esta sessão permanece na clínica atual. A troca de clínica ainda não está disponível.`

---

## 7. Navegação autenticada

Cinco destinos fixos:

1. **Início** — `/`
2. **Pacientes** — `/pacientes`
3. **Registro** — `/registro`
4. **Documentos** — `/documentos`
5. **Configurações** — `/configuracoes`

No celular, barra inferior com esses cinco nomes. No tablet, a mesma lista vira barra lateral à esquerda, com a marca **Prontuário**. O item ativo tem fundo sálvia, traço verde-petróleo e rótulo na cor da marca.

Telas filhas não entram na barra. Abrem no fluxo e têm **Voltar**.

### Mapa de rotas

| Tela | Caminho | Função |
| --- | --- | --- |
| Início | `/` | Painel do dia |
| Lista de pacientes | `/pacientes` | Busca, filtros e fichas fictícias |
| Cadastro | `/pacientes/novo` | Formulário local, sem envio |
| Perfil do paciente | `/pacientes/ficha` | Cabeçalho, alerta, atalhos e linha do tempo |
| Prontuário | `/registro` | Queixa e índice clínico |
| Anamnese | `/registro/anamnese` | Formulário de exemplo, só leitura |
| Histórico | `/registro/historico` | Linha do tempo fictícia |
| Evolução | `/registro/evolucao` | Nota local, sem gravação |
| Procedimentos | `/registro/procedimentos` | Tabela visual |
| Materiais | `/registro/materiais` | Produtos e lotes de exemplo |
| Odontograma | `/registro/odontograma` | Arcada para seleção local |
| Mapa facial | `/registro/mapa-facial` | Esquema de regiões |
| Termos | `/documentos` | Lista documental de exemplo |
| Galeria | `/documentos/galeria` | Enquadramentos ilustrativos |
| Antes e depois | `/documentos/antes-depois` | Comparação sem foto real |
| Editor de termo | `/documentos/editor` | Texto editável só nesta tela |
| Consentimento | `/documentos/consentimento` | Leitura e ciência visual |
| Assinatura na tela | `/documentos/assinatura` | Traço local, sem valor jurídico |
| Assinatura remota | `/documentos/assinatura-remota` | Narrativa em 4 passos, sem envio |
| Página documental | `/documentos/pdf` | Página desenhada, não é PDF |
| Auditoria | `/documentos/auditoria` | Trilha visual fictícia |
| Configurações | `/configuracoes` | Conta, clínica, aparência e saída |
| Perfil profissional | `/configuracoes/perfil` | Identidade fictícia |
| Mapa dos módulos | `/mapa` | Índice de todas as telas |
| Estados | `/estados/[estado]` | Carregamento, vazio, erro e outros |

`/demonstracao` redireciona para `/`. A experiência principal é o aplicativo autenticado.

`/atelier` é prévia interna de componentes. Fora do desenvolvimento, mostra `Prévia indisponível`. Não faz parte do fluxo da clínica.

### Como as telas se chamam

```text
Início
  ├─ abre a ficha da pessoa
  ├─ abre Termos
  └─ abre o mapa dos módulos e os estados

Pacientes
  ├─ Cadastro
  └─ Perfil
       ├─ Anamnese
       ├─ Odontograma
       ├─ Mapa facial
       └─ Galeria

Registro
  ├─ Anamnese
  ├─ Histórico
  ├─ Evolução
  ├─ Procedimentos
  ├─ Materiais
  ├─ Odontograma
  └─ Mapa facial

Documentos
  ├─ Galeria
  │    └─ Antes e depois
  ├─ Editor de termo
  ├─ Consentimento
  │    └─ Assinatura na tela
  ├─ Página documental
  ├─ Assinatura remota
  └─ Auditoria

Configurações
  ├─ Perfil profissional
  └─ Mapa dos módulos
```

Cada área da barra guarda a primeira tela daquele grupo. Voltar nas filhas retorna ao pai.

### Mapa dos módulos — `/mapa`

Título: `Todo o aplicativo visual`.  
Detalhe: `Escolha um módulo. Cada tela é uma composição, não uma promessa vazia.`

Grupos: Consultório, Prontuário, Documentos e Estados. No celular estreito, o que não cabe na barra se alcança por esse mapa ou pelos links da própria tela.

---

## 8. Início — `/`

Linha discreta: `Demonstração visual. Dados fictícios, sem gravação e sem validade jurídica.`

Cabeçalho da sessão.

Faixa de marca:

- Saudação: `Bom dia. O consultório exemplo está em ordem.`
- Resumo: `Três fichas fictícias e um termo em leitura. Nenhum horário operacional foi criado.`

Dois cartões, lado a lado quando a largura permite:

1. **Próxima atenção.** Pessoa Exemplo, horário e nota. Ação: **Abrir ficha**.
2. **Documento.** `Termo em leitura`. Detalhe: `O consentimento fictício ainda não foi marcado nesta prévia.` Ação: **Abrir termos**.

Abaixo, **Agenda** com as três pessoas do dia. Cada linha abre a ficha.

Atalhos de estado: **Ver mapa dos módulos**, **Ver carregamento**, **Ver vazio**, **Ver erro**.

Estados desta tela:

- Carregando: faixa e cartões em espera, sem lista falsa.
- Vazio: não há registros; a agenda pode dizer `Agenda visual livre`.
- Erro: a leitura falhou e existe tentar novamente.

---

## 9. Pacientes

### Lista — `/pacientes`

Sobrancelha **Pacientes**.  
Título: `Lista do consultório exemplo`.  
Detalhe: `A busca e os filtros acontecem só nesta tela.`

Busca: rótulo `Buscar pessoa fictícia`, dica `Nenhum índice clínico é consultado.` Compara o nome, sem diferenciar maiúsculas.

Filtros: **Todos**, **Harmonização**, **Odontologia**, **Avaliação**. O filtro olha o foco, não o status.

Ação: **Abrir cadastro vazio**.

Busca sem resultado: `Nenhuma pessoa corresponde a essa busca.`

| Pessoa | Iniciais | Foco | Status | Tom | Próxima visita | Nota |
| --- | --- | --- | --- | --- | --- | --- |
| Pessoa Exemplo | PE | Harmonização | Retorno | sucesso | 18/12/2026 · 09:30 | Retorno visual para acompanhar a região malar. Nenhum dado clínico real. |
| Pessoa Modelo | PM | Odontologia | Avaliação | atenção | 18/12/2026 · 11:00 | Avaliação demonstrativa da arcada superior. Sem registro em banco. |
| Pessoa Rascunho | PR | Avaliação | Novo | neutro | Sem horário | Ficha aberta apenas para mostrar o cadastro. Não será salva. |

Toque na linha abre o perfil de Pessoa Exemplo. Voltar leva ao Início.

A lista **não** mostra anamnese, foto nem documento.

### Cadastro — `/pacientes/novo`

Sobrancelha **Cadastro**.  
Título: `Nova ficha visual`.  
Detalhe: `O botão apenas valida a tela. O Supabase não recebe este formulário.`

Campos:

- **Nome fictício.** Obrigatório, pelo menos 3 letras. Erro: `Informe um nome fictício com pelo menos 3 letras.`
- **Motivo da visita.** Livre. Dica: `Campo livre, só nesta sessão de tela.`

Botão: **Simular cadastro**.  
Sucesso visual: `{nome} não foi cadastrado. A validação ficou apenas na tela.`

O cadastro real, na Fase 3, pedirá paciente e responsável legal, validará no servidor e isolará o registro na clínica.

### Perfil — `/pacientes/ficha`

Cartão com nome, selo, horário, foco e nota.

Alerta: **Alerta fictício** — `Produto exemplo. Não é uma alergia real.`

Atalhos: Anamnese, Odontograma, Mapa facial, Galeria.

Linha do tempo:

- 18/11/2026 — Consulta visual de avaliação da face.
- 02/12/2026 — Leitura do termo fictício de consentimento.
- 17/12/2026 — Retorno preparado somente para esta demonstração.

Voltar leva à lista.

---

## 10. Registro clínico

### Prontuário — `/registro`

Sobrancelha: **Pessoa Exemplo**. Título: **Prontuário**.

Cartão de atenção:

- Alerta fictício: `Produto exemplo. Marcado só para mostrar o destaque clínico.`
- Queixa: `Harmonizar a região malar e revisar a arcada superior, nesta prévia.`

Índice, cada linha com **Abrir**:

| Seção | Detalhe |
| --- | --- |
| Anamnese | Formulário de exemplo |
| Histórico | Linha do tempo |
| Evolução | Nota local |
| Procedimentos | Tabela visual |
| Materiais | Lotes de exemplo |
| Odontograma | Arcada |
| Mapa facial | Esquema de regiões |

No tablet, queixa e índice ficam lado a lado.

### Anamnese — `/registro/anamnese`

Título: `Formulário completo de exemplo`.  
Detalhe: `Campos preenchidos com texto fictício. Não há botão de gravação.`

| Campo | Texto |
| --- | --- |
| Queixa principal | Ver, nesta prévia, a queixa no topo da ficha. |
| História médica | Nega condições reais. O texto mostra o bloco narrativo. |
| Condições sistêmicas | Nenhuma condição fictícia além do exemplo abaixo. |
| Alergias | Produto exemplo — selo de alerta, sem paciente real. |
| Medicamentos | Sem itens de exemplo. |
| Antecedentes odontológicos | Revisão visual da arcada superior, sem procedimento. |
| Hábitos | Não fumante na ficha de exemplo. |

Alergia usa fundo de atenção. Pai: prontuário.

### Histórico — `/registro/historico`

Título: `Linha clínica de exemplo`.

- 12/08/2026 — Abertura visual da ficha de Pessoa Exemplo.
- 18/11/2026 — Avaliação facial de demonstração, sem aplicação.
- 02/12/2026 — Termo fictício marcado como lido nesta prévia.
- 17/12/2026 — Revisão da arcada superior no odontograma local.

Quando o histórico for real, correção entra como adendo. A interface não oferece apagar nem substituir em silêncio.

### Evolução — `/registro/evolucao`

Título: `Nota do retorno`. O texto editável dura só enquanto a tela está aberta.

- **Subjetivo**, só leitura: `Pessoa Exemplo refere satisfação com o resultado visual anterior.`
- **Objetivo**, só leitura: `Simetria de exemplo preservada. Sem edema descrito.`
- **Plano demonstrativo**, editável: `Retorno visual sem intercorrência fictícia. Região malar apenas observada.`

Botão: **Manter nota nesta tela**.  
Depois: `A nota continuou apenas nesta tela. Nenhum prontuário foi atualizado.`

### Procedimentos — `/registro/procedimentos`

Título: `Registros visuais`.  
Detalhe: `Nenhum destes itens foi executado ou cobrado.`

| Procedimento | Data | Estado |
| --- | --- | --- |
| Avaliação facial | 18/11/2026 | Concluída na prévia |
| Mapeamento malar | 02/12/2026 | Somente desenho |
| Revisão de arcada | 17/12/2026 | Sem procedimento |

### Materiais — `/registro/materiais`

Título: `Produtos e lotes de exemplo`.  
Detalhe: `Quantidades ilustrativas. Não há estoque ligado a esta lista.`

| Produto | Lote | Validade | Quantidade |
| --- | --- | --- | --- |
| Ácido hialurônico exemplo | LOTE-DEMO-01 | 08/2027 | 2 seringas |
| Toxina botulínica exemplo | LOTE-DEMO-02 | 03/2027 | 1 frasco |
| Anestésico exemplo | LOTE-DEMO-03 | 01/2027 | 4 tubetes |

### Odontograma — `/registro/odontograma`

Numeração FDI. Duas arcadas de 16 dentes, roláveis na horizontal.

Superior: 18 17 16 15 14 13 12 11 21 22 23 24 25 26 27 28.  
Inferior: 48 47 46 45 44 43 42 41 31 32 33 34 35 36 37 38.

Marcas iniciais: 16 e 46 observados; 26 e 36 restaurados na prévia. Seleção inicial: 16.

Cada dente é um botão com número, coroa e raiz.

- Selecionado: coroa jade.
- Restaurado: coroa sálvia.
- Observado: borda de atenção.
- Sem marca: superfície branca e borda neutra.

Legenda: Sem marca, Observado, Restaurado na prévia, Selecionado.

Nota fixa: `A cor distingue o estado demonstrativo. Ela não diagnostica e não grava procedimento.`

Texto do dente:

- Observado: `Observado na prévia. Sem diagnóstico.`
- Restaurado: `Restaurado na prévia. Sem procedimento gravado.`
- Sem marca: `Sem marca nesta prévia.`

Estados nomeados: `Arcada vazia`, `Odontograma indisponível`.

### Mapa facial — `/registro/mapa-facial`

Sobrancelha: **Esquema não validado**.

Aviso: `Esquema de regiões. A representação anatômica definitiva depende de validação clínica antes de qualquer uso. Não indica dose, produto ou aplicação.`

Rosto esquemático em sálvia, com pontos clicáveis, e lista das regiões. Seleção inicial: **Malar**.

| Região | x | y |
| --- | --- | --- |
| Testa | 0,50 | 0,12 |
| Glabela | 0,50 | 0,22 |
| Região periorbital | 0,32 | 0,32 |
| Malar | 0,28 | 0,48 |
| Sulco nasogeniano | 0,42 | 0,58 |
| Lábios | 0,50 | 0,66 |
| Mento | 0,50 | 0,78 |
| Mandíbula | 0,70 | 0,80 |

Nota de toda região: `Região nomeada para orientação visual. Sem dose, produto ou ponto de aplicação.`

O mapa não é coordenada anatômica validada. Não desenha agulha, dose nem produto.

---

## 11. Documentos

### Termos — `/documentos`

Título: **Documentos da ficha**.

| Documento | Estado | Tom | Abre |
| --- | --- | --- | --- |
| Consentimento de harmonização | AGUARDANDO ASSINATURA | atenção | Consentimento |
| Orientação pós-visual | RASCUNHO | neutro | Editor |
| Ciência de imagem ilustrativa | ASSINADO | sucesso | Página documental |

Pessoa em todos: `Pessoa Exemplo · demonstração`.

Links: Fotografias, Antes e depois, Assinatura remota, Auditoria documental.

O selo ASSINADO é estado visual de exemplo. Não há validade jurídica.

Texto-base do termo:

```text
Termo de consentimento — versão demonstrativa

Pessoa Exemplo declara, somente nesta prévia, que leu a explicação visual do procedimento fictício de harmonização da região malar.

Este documento não identifica uma pessoa real, não coleta assinatura válida e não autoriza atendimento.

Profissional Exemplo · registro demonstrativo EX-0000.
```

### Galeria — `/documentos/galeria`

Seis enquadramentos, sem arquivo de imagem. Cada azulejo diz `Sem fotografia real`.

| Id | Nome | Legenda |
| --- | --- | --- |
| frente | Frente | Enquadramento facial de exemplo |
| perfil | Perfil | Contorno ilustrativo |
| sorriso | Sorriso | Arcada em repouso visual |
| malar | Malar | Região destacada no mapa |
| detalhe | Detalhe | Textura não fotográfica |
| retorno | Retorno | Comparação ainda sem imagem |

Link: **Comparar antes e depois**.

Quando houver foto de verdade, ela fica em armazenamento privado. A lista de pacientes não mostra a imagem. A tela nunca usa URL pública permanente.

### Antes e depois — `/documentos/antes-depois`

- Antes: **Antes** / `Volume de exemplo`.
- Depois: começa como `Aguardando comparação`.

**Mostrar o depois** pinta o painel direito e muda o título para `Depois, ainda ilustrativo`. O botão vira **Voltar ao antes**.

Detalhe: `A troca altera só a cor do painel. Não há fotografia clínica.`

### Editor — `/documentos/editor`

Título: `Termo em rascunho`.  
Detalhe: `As alterações desaparecem ao sair. Não existe versão publicada.`  
Ação: **Restaurar texto de demonstração**.

### Consentimento — `/documentos/consentimento`

Título: `Leitura fictícia`.  
Detalhe: `Marcar a ciência não gera aceite jurídico nem registra o evento.`

Botão: **Marcar ciência apenas na tela**.  
Depois: `Ciência visual marcada` e `A marcação ficou neste aparelho, nesta tela, sem documento assinado.`

Link: **Ver traço na tela**.

O aceite real guardará versão do termo, momento, identificador e evidência. Esta tela não faz isso.

### Assinatura na tela — `/documentos/assinatura`

Título: `Traço sem validade`.  
Detalhe: `Desenhe com o dedo ou o mouse. O traço não é armazenado nem enviado.`  
Aviso: `Este traço não identifica Pessoa Exemplo e não conclui um termo.`

A interface não chama este traço de assinatura válida.

### Assinatura remota — `/documentos/assinatura-remota`

Quatro passos:

1. A prévia mostra o termo na sala.
2. Um envio simulado apareceria para um contato fictício.
3. A pessoa exemplo abriria o link apenas nesta narrativa.
4. O consultório veria o retorno visual, sem documento válido.

Título: `Passo N de 4`.  
Detalhe: `Nenhuma mensagem é disparada. A Autentique permanece para a Fase 5.`

Botão **Avançar simulação**. No último passo, **Reiniciar narrativa**.

### Página documental — `/documentos/pdf`

Não é um arquivo PDF.

Sobrancelha **Documento**. Título: `Página 1 de 1`.  
Rodapé: `Isto é uma página desenhada no aplicativo, não um arquivo PDF aberto. Sem validade jurídica.`

O documento futuro terá hash SHA-256, QR verificável e histórico. Quem só lê o QR não vê o prontuário. Isso não entra agora.

### Auditoria — `/documentos/auditoria`

Título: `Histórico documental de exemplo`.  
Detalhe: `A lista mostra como o rastro aparecerá. Ela não lê a tabela de auditoria.`

| Quando | O que aparece |
| --- | --- |
| 17/12/2026 · 09:10 | Página visual aberta na demonstração. |
| 17/12/2026 · 09:12 | Texto do termo exibido, sem download. |
| 17/12/2026 · 09:14 | Traço local iniciado e descartável. |
| 17/12/2026 · 09:15 | Nenhum evento foi escrito na auditoria real. |

A trilha real é só de acréscimo. A tela não edita nem apaga evento.

---

## 12. Configurações e perfil

### Configurações — `/configuracoes`

1. **Minha conta.** Nome, papel e **Perfil profissional**.
2. **Minha clínica.** Nome da clínica e papel nesta clínica.
3. **Aparência.** `O aplicativo acompanha o modo claro ou escuro do aparelho.` Se o modo for conhecido: `Neste momento, o aparelho está no modo claro.` ou `...escuro.`
4. **Segurança.** `Encerre a sessão neste aparelho quando terminar o atendimento.` Botão **Sair da conta**, que vira `Saindo da conta`. Falha: `Não foi possível encerrar a sessão. Tente novamente.`
5. **Informações.** Aplicativo `Prontuário Digital`, versão `0.1.0`, linha `Odontologia e harmonização orofacial.`

Há também o link **Ver mapa dos módulos**.

Sair limpa a sessão neste aparelho e volta para Entrar.

### Perfil profissional — `/configuracoes/perfil`

Tela visual. Não altera a sessão.

Título: **Profissional Exemplo**.  
Detalhe: `CRO demonstrativo EX-0000. Esta identidade não representa um conselho real.`

Indicadores: **HOF** / Harmonização visual, e **ODONTO** / Avaliação de arcada.

Cartão **Assinatura visual**: `O traço abaixo é decorativo e não assina documento.`

---

## 13. Estados que toda área clínica precisa mostrar

Rotas em `/estados/...`.

| Estado | Caminho | O que a pessoa vê |
| --- | --- | --- |
| Login visual | `/estados/acesso` | Campos inertes. A sessão real fica em Entrar |
| Carregamento | `/estados/carregamento` | Painel em espera, sem dados inventados |
| Vazio | `/estados/vazio` | Lista sem pessoas e agenda livre |
| Erro | `/estados/erro` | Falha e recuperação local |
| Confirmação | `/estados/confirmacao` | Decisão visual, sem efeito fora da tela |
| Busca | `/estados/busca` | A mesma busca e os mesmos filtros da lista |
| Formulário | `/estados/formulario` | Validação visual, sem persistência |

Mensagens genéricas:

- Vazio: `Nada para mostrar` / `A lista ainda não tem registros.`
- Erro: `Não foi possível mostrar esta ficha` / `A leitura falhou nesta tela.`

---

## 14. Jornada que o frontend deve permitir percorrer

Um profissional autenticado faz isto sem sair do desenho:

1. Lê o painel e abre Pessoa Exemplo pela próxima atenção ou pela agenda.
2. Vê alerta, atalhos e linha do tempo.
3. Entra no prontuário, lê a queixa e abre anamnese, histórico e evolução.
4. Na evolução, altera o plano e mantém a nota só naquela tela.
5. Vê procedimentos e materiais.
6. No odontograma, seleciona outro dente e lê a marca.
7. No mapa facial, seleciona Malar e lê que não há dose nem produto.
8. Abre a galeria, escolhe um enquadramento e alterna antes e depois.
9. Abre o termo em espera, marca a ciência na tela e vê o traço sem guardar.
10. Percorre os quatro passos da assinatura remota e volta.
11. Abre a página documental e a trilha de auditoria.
12. Em Configurações, confere nome, papel e clínica, e sai.

No celular: barra inferior e Voltar. No tablet: barra lateral e miolo em colunas.

---

## 15. O que ainda vem depois desta fase

Não pedir isso no prompt de frontend agora:

1. Cadastro real de paciente e responsável, com validação e RLS.
2. Anamnese, evolução e adendo gravados.
3. Procedimentos, produtos e lotes reais.
4. Odontograma e mapa facial ligados ao prontuário real.
5. Fotos em armazenamento privado e comparação.
6. Termos e aceite com evidência.
7. OTP, evidências e assinatura, depois da análise jurídica.
8. Autentique por OAuth de cada clínica. Sem chave única no aplicativo.
9. PDF, SHA-256, QR e auditoria real.
10. Rascunho offline cifrado e sincronização.
11. Build e lojas.

---

## 16. Regras que o prompt de frontend deve repetir

1. Reproduzir Clinical Minimal. Não trocar o visual, não usar dourado como alerta e não usar sombra como linguagem principal.
2. Português do Brasil em todos os rótulos, erros e avisos. Manter as frases citadas.
3. Cinco abas autenticadas e as filhas desta lista. Não inventar financeiro, chat, estoque real nem agenda publicável.
4. Dados de exemplo exatamente nestas três pessoas, neste profissional e nestes documentos. Não usar nome, foto ou CRO reais.
5. Toda ação clínica local termina num aviso de que nada foi gravado, enviado ou assinado.
6. Login real é a única porta da sessão. A composição visual de login não autentica.
7. Sem conexão, nada clínico abre a partir do aparelho.
8. Lista de pacientes não mostra anamnese, foto nem documento.
9. Mapa facial e odontograma não diagnosticam, não dosam e não gravam procedimento.
10. Tema claro e escuro seguem o aparelho.
11. Celular em uma coluna; a partir de 768 dp no lado menor, colunas e barra lateral.
12. Botões e abas têm nome acessível e estado selecionado.
13. Não colocar segredo, chave de servidor nem texto que finja criptografia, hash, QR ou assinatura válida.
14. Correção futura é adendo. O histórico não tem botão de apagar.
15. A referência visual externa serve só para qualidade de acabamento. Não substitui este produto.

---

## 17. O que pedir de volta à outra IA

Peça um prompt que instrua a melhoria do frontend do Prontuário Digital com este documento como fonte de comportamento e de aparência.

O prompt deve exigir:

- as telas e o mapa de navegação da seção 7;
- a jornada da seção 14, no celular e no tablet;
- os quatro estados da seção 13;
- a paleta, o tipo e os componentes da seção 5;
- os textos de exemplo das seções 8 a 12, sem suavizar os avisos;
- as proibições da seção 16;
- acabamento visual alto, com hierarquia clara, sem transformar o consultório num catálogo de cartões iguais.

O prompt deve proibir:

- backend novo, banco novo, login novo, upload, câmera real, PDF gerado, QR, hash e envio de mensagem;
- copiar outro prontuário ou outro design system;
- tratar a demonstração como prontuário com valor clínico ou jurídico;
- publicar ou alterar produção sem nova autorização.

Quando o prompt voltar, a implementação acontece neste repositório. A publicação na Vercel só ocorre depois de verificação e autorização.
