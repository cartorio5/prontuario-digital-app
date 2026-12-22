# Prontuário Digital — como o aplicativo deve funcionar

Documento de origem para outra inteligência artificial. Ele descreve o produto inteiro do ponto de vista de quem usa a tela: quem entra, o que vê, o que pode fazer, para onde vai, como a interface se comporta e o que ela nunca pode prometer.

Use este texto para escrever um prompt de construção de frontend. O prompt deve pedir a mesma experiência, os mesmos fluxos, a mesma identidade visual e os mesmos limites. Não peça banco, autenticação nova, armazenamento de foto, PDF real, assinatura jurídica nem integração com outro sistema.

O aplicativo é um prontuário eletrônico para clínicas de odontologia e harmonização orofacial. Roda em celular e tablet, Android e iOS, e também abre no navegador. O profissional registra o atendimento no consultório. O paciente e o responsável legal entram só nos fluxos de leitura, consentimento e confirmação, quando esses fluxos existirem de verdade.

A interface já desenhada é a experiência que o frontend deve reproduzir. Os dados visíveis são fictícios e identificados como exemplo. A tela deixa isso explícito. Nada do que o usuário digita na ficha clínica é gravado.

---

## 1. O que o produto é

Nome: **Prontuário Digital**.

Identidade visual: **Clinical Minimal**. Precisão, calma e leitura clínica. Fundo off-white, verde-petróleo como marca, sálvia como seleção, champanhe só como detalhe. Champanhe nunca é cor de alerta.

Frase de apoio: odontologia e harmonização orofacial.

Versão mostrada nas configurações: 0.1.0.

O consultório de exemplo tem três pessoas fictícias, um profissional fictício e documentos de demonstração. Nenhum deles representa paciente, conselho ou procedimento real.

### Para quem

- Equipe da clínica, já autenticada: administrador, profissional e funcionário. Cada pessoa pertence a uma ou mais clínicas. A sessão fica numa clínica por vez.
- Paciente e responsável legal, no futuro, apenas para identificar, ler termo e confirmar. Esse papel ainda não tem área própria no aplicativo.
- Mais de uma clínica no mesmo produto, com dados isolados. A troca de clínica ainda não existe na tela. Se a conta tiver mais de uma clínica, a interface avisa que a sessão permanece na clínica atual.

### O que a pessoa consegue fazer na interface

1. Entrar com e-mail e senha, ou ser barrada com uma mensagem clara.
2. Ver o painel do dia: saudação, próxima atenção, documento pendente e agenda.
3. Buscar e filtrar pacientes, abrir a ficha e iniciar um cadastro vazio.
4. Abrir o prontuário e, a partir dele, anamnese, histórico, evolução, procedimentos, materiais, odontograma e mapa facial.
5. Ver a galeria ilustrativa, comparar antes e depois, ler termos, editar um rascunho local, marcar ciência na tela, desenhar um traço, percorrer a narrativa de assinatura remota, ver uma página documental e uma trilha visual de auditoria.
6. Ver configurações da conta, o papel, a clínica, a aparência do aparelho e sair.

### O que a interface não faz, e o prompt não deve inventar

- Não grava paciente, anamnese, evolução, procedimento, lote, foto ou termo.
- Não envia e-mail, SMS, OTP nem link de assinatura.
- Não abre arquivo PDF, não calcula hash e não mostra QR verificável.
- Não trata traço na tela como assinatura válida.
- Não mostra fotografia clínica real. Os espaços de imagem são painéis de cor e legenda.
- Não oferece prontuário offline. Sem conexão, a tela diz que os dados clínicos ficam indisponíveis até a validação no servidor.
- Não troca de clínica.
- Não publica horário, não cobra e não controla estoque.

Quando o produto estiver completo, o mesmo desenho de telas deve sustentar o atendimento de ponta a ponta: identificação, anamnese, procedimento, foto privada, termo, confirmação de identidade, documento verificável e correção por adendo, inclusive depois de uma queda breve de rede. Esse destino explica por que cada tela existe. O frontend pedido agora reproduz a experiência visual e o fluxo, com os avisos de que a gravação ainda não acontece.

---

## 2. Princípios da experiência

- Mobile primeiro. A mesma informação cabe no celular e ganha colunas no tablet.
- Leitura clínica antes de decoração. Título, queixa, alerta e próximo passo aparecem cedo.
- Uma ação principal por tela. Ações secundárias são links calmos, na cor jade.
- Toda lista clínica tem quatro estados: pronto, carregando, vazio e erro. O erro oferece tentar de novo.
- Alerta clínico usa superfície de atenção (argila), nunca dourado.
- Seleção usa sálvia. Item ativo na navegação usa fundo sálvia e traço verde-petróleo.
- Texto curto, em português do Brasil, sem jargão de sistema. Datas no formato `dd/mm/aaaa`. Horários com ponto médio: `18/12/2026 · 09:30`.
- Acessibilidade: botões com nome, abas com estado selecionado, alerta de formulário anunciado, contraste de texto secundário em `#5C6E68` no tema claro.
- Toque mínimo confortável, cerca de 48 dp na barra e 40 dp nos filtros.
- Sombra quase não existe. Separação vem de superfície branca, borda e troca de fundo. O único bloco de cor plena é a faixa de marca do painel.

---

## 3. Identidade visual

### Cores

Tema claro e tema escuro acompanham o aparelho. O aplicativo não tem interruptor próprio de tema.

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

Foco e pressionado escurecem a marca. Controle desabilitado fica com opacidade 0,6. Somente leitura usa superfície sálvia.

### Tipo

Na web: Inter na interface e nos títulos. No aparelho: fonte do sistema.

| Uso | Tamanho |
| --- | --- |
| Título de página | 28 a 32 |
| Título de marca no painel | até 34 |
| Seção | 20 |
| Corpo | 16 |
| Apoio e meta | 13 a 14 |
| Rótulo e sobrancelha | 12 a 13, em versalete visual quando for eyebrow |

### Espaço e forma

Escala de 4 dp: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.

- Margem da tela: 16 no celular, 24 no desktop.
- Espaço entre seções: 24.
- Espaço entre rótulo e campo: 8.
- Raio do campo: 12. Cartão: 16. Modal: 22. Indicador: 8.
- Pílula (raio máximo) só em marcas, avatares e filtros.

Largura máxima do conteúdo: 640 no celular e 1040 no tablet. O conteúdo não estoura a tela.

### Ícones

Marcas geométricas desenhadas, sem biblioteca de ícones: pessoa, prontuário, calendário, documento e alerta. Caixa de 28 dp, fundo sálvia, traço na cor da marca. O alerta é um losango na cor de atenção.

### Componentes que se repetem

- **Faixa de marca:** fundo na cor da marca, texto claro, uma frase de saudação e um resumo.
- **Cartão de superfície:** fundo branco, borda suave, raio 16. Variante de atenção para alergia e alerta.
- **Selo de status:** pílula com tom neutro, sucesso, atenção ou perigo. Exemplos: Retorno, Avaliação, Novo, AGUARDANDO ASSINATURA, RASCUNHO, ASSINADO.
- **Campo:** rótulo em negrito pequeno, controle, erro em perigo, dica em texto secundário.
- **Botão principal:** fundo da marca, texto claro, estado ocupado com rótulo no gerúndio.
- **Ação calma:** texto jade, sem fundo, para voltar, abrir e navegar.
- **Busca:** um campo com rótulo visível.
- **Filtros:** faixa horizontal. O filtro ativo usa fundo da marca e texto claro.
- **Linha de pessoa:** ícone, nome, foco e horário, selo à direita. Altura mínima 64.
- **Linha do tempo:** fio jade à esquerda, data em eyebrow, texto do evento.
- **Tabela clínica:** rola na horizontal no celular. Cabeçalho em superfície muda. Colunas nomeadas.
- **Estados:** esqueleto no carregamento; título e mensagem no vazio; título, mensagem e tentar novamente no erro.

---

## 4. Onde a pessoa está

### Fora da sessão

| Tela | Função |
| --- | --- |
| Entrar | E-mail e senha da equipe |
| Recuperar senha | Pede o e-mail e explica que o envio ainda não está ativo |
| Acesso bloqueado | Conta sem perfil, inativa, sem clínica ou sem permissão nesta clínica |
| Sem conexão | Dados clínicos fechados até o servidor responder |

Quem não está autorizado não vê pacientes, prontuário nem documentos.

### Dentro da sessão

Cinco destinos fixos:

1. **Início**
2. **Pacientes**
3. **Registro**
4. **Documentos**
5. **Configurações**

No celular, barra inferior com esses cinco nomes. O item ativo tem fundo sálvia, traço verde-petróleo e rótulo na cor da marca.

No tablet, a mesma lista vira barra lateral à esquerda. Tablet é o aparelho cujo lado menor tem pelo menos 768 dp. Celular deitado continua celular.

Telas filhas não entram na barra. Elas abrem por cima do fluxo e têm **Voltar**.

### Mapa de rotas da experiência autenticada

| Tela | Caminho |
| --- | --- |
| Início | `/` |
| Lista de pacientes | `/pacientes` |
| Cadastro | `/pacientes/novo` |
| Perfil do paciente | `/pacientes/ficha` |
| Prontuário | `/registro` |
| Anamnese | `/registro/anamnese` |
| Histórico | `/registro/historico` |
| Evolução | `/registro/evolucao` |
| Procedimentos | `/registro/procedimentos` |
| Materiais | `/registro/materiais` |
| Odontograma | `/registro/odontograma` |
| Mapa facial | `/registro/mapa-facial` |
| Termos | `/documentos` |
| Galeria | `/documentos/galeria` |
| Antes e depois | `/documentos/antes-depois` |
| Editor de termo | `/documentos/editor` |
| Consentimento | `/documentos/consentimento` |
| Assinatura na tela | `/documentos/assinatura` |
| Assinatura remota | `/documentos/assinatura-remota` |
| Página documental | `/documentos/pdf` |
| Auditoria | `/documentos/auditoria` |
| Configurações | `/configuracoes` |
| Perfil profissional | `/configuracoes/perfil` |

Há ainda um mapa interno, para quem precisa ver todos os módulos de uma vez, agrupados em Consultório, Prontuário, Documentos e Estados. No celular estreito, o que não cabe na barra principal se alcança por esse mapa ou pelos links da própria tela.

### Como as telas se chamam

```text
Início
  ├─ abre a ficha da pessoa
  └─ abre Termos

Pacientes
  ├─ Cadastro
  └─ Perfil
       ├─ Anamnese
       ├─ Odontograma
       ├─ Mapa facial
       └─ Galeria

Registro (prontuário da pessoa em atendimento)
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
  └─ Perfil profissional
```

Cada área da barra guarda a primeira tela daquele grupo. Voltar nas filhas retorna ao pai: prontuário para as fichas clínicas, lista para o perfil, termos para o documento.

---

## 5. Acesso

### Entrar

Título: **Entrar**. Subtítulo: **Acesso restrito à equipe da clínica.**

Campos: E-mail e Senha. A senha é oculta. Enter no campo de senha envia o formulário.

Validação antes de qualquer pedido:

- E-mail precisa ter formato válido e no máximo 254 caracteres. Erro: `Informe um e-mail válido.`
- Senha não pode ficar em branco. Erro: `Informe a senha.`

Durante o envio, os campos travam, a senha some da tela e o botão mostra que está ocupado. Um segundo toque é ignorado.

Resultados:

- Credencial recusada: `E-mail ou senha incorretos.` A mensagem é genérica. Não diz se o e-mail existe.
- Sem rede: `Sem conexão. Não foi possível entrar.`
- Sucesso: abre o Início da clínica autorizada.

Não há cadastro público nesta tela.

### Recuperar senha

Título: **Recuperar senha**. Subtítulo deixa claro que o pedido ainda não envia e-mail nem lê token de endereço. O campo é o e-mail. Se o e-mail for inválido, usa a mesma frase do login. Enquanto o envio não existir, a tela responde: `A recuperação de senha ainda não está ativa. Falta confirmar o envio do e-mail, o endereço de retorno e a abertura do link no aplicativo.`

### Acesso bloqueado

Título: **Acesso bloqueado**. Uma frase, conforme o motivo, e o botão **Sair**.

| Motivo | Frase |
| --- | --- |
| Sem perfil | Sua conta ainda não tem um perfil autorizado. |
| Perfil inativo | Seu acesso está desativado. |
| Sem clínica | Sua conta não tem uma clínica ativa. |
| Clínica não autorizada | Você não tem acesso a esta clínica. |

Papéis aceitos: Administrador, Profissional, Funcionário. Qualquer outro papel não autoriza a entrada.

### Sem conexão depois de entrar

Título: **Sem conexão**. Subtítulo: `Os dados clínicos ficam indisponíveis até a validação no servidor. Nada foi aberto a partir do aparelho.` Ações: **Tentar novamente** e **Sair**.

### Cabeçalho da sessão

No Início e em Configurações, o cabeçalho mostra nome de exibição, nome da clínica e papel. Se houver mais de uma clínica autorizada, uma linha avisa que a sessão permanece na clínica atual e que a troca ainda não está disponível.

---

## 6. Início

Faixa de marca, em cor plena:

- Saudação: `Bom dia. O consultório exemplo está em ordem.`
- Resumo: `Três fichas fictícias e um termo em leitura. Nenhum horário operacional foi criado.`

Dois cartões lado a lado quando a largura permite, empilhados no celular:

1. **Próxima atenção.** Nome, horário e nota da primeira pessoa. Ação: **Abrir ficha**.
2. **Documento.** Sobrancelha na cor de informação. Título `Termo em leitura`. Detalhe: `O consentimento fictício ainda não foi marcado nesta prévia.` Ação: **Abrir termos**.

Abaixo, eyebrow **Agenda** e a lista das pessoas do dia. Cada linha abre a ficha.

Acima de tudo, uma linha discreta: `Demonstração visual. Dados fictícios, sem gravação e sem validade jurídica.`

Estados desta tela, reutilizados como modelo das outras:

- Carregando: a faixa e os cartões viram espera, sem lista falsa.
- Vazio: título e mensagem de que não há registros; a agenda pode dizer `Agenda visual livre` e `Quando não houver horários, o dia permanece aberto.`
- Erro: a leitura falhou e existe ação de tentar novamente.

---

## 7. Pacientes

### Lista

Sobrancelha **Pacientes**. Título: `Lista do consultório exemplo`. Detalhe: `A busca e os filtros acontecem só nesta tela.`

Busca com rótulo `Buscar pessoa fictícia` e dica `Nenhum índice clínico é consultado.` A busca compara o nome, sem diferenciar maiúsculas, em português.

Filtros: **Todos**, **Harmonização**, **Odontologia**, **Avaliação**. O filtro olha o foco da ficha, não o status.

Ação: **Abrir cadastro vazio**.

Se a busca não achar ninguém: `Nenhuma pessoa corresponde a essa busca.`

Cada linha mostra nome, foco, próxima visita e selo:

| Pessoa | Iniciais | Foco | Status | Tom | Próxima visita | Nota |
| --- | --- | --- | --- | --- | --- | --- |
| Pessoa Exemplo | PE | Harmonização | Retorno | sucesso | 18/12/2026 · 09:30 | Retorno visual para acompanhar a região malar. Nenhum dado clínico real. |
| Pessoa Modelo | PM | Odontologia | Avaliação | atenção | 18/12/2026 · 11:00 | Avaliação demonstrativa da arcada superior. Sem registro em banco. |
| Pessoa Rascunho | PR | Avaliação | Novo | neutro | Sem horário | Ficha aberta apenas para mostrar o cadastro. Não será salva. |

Toque na linha abre o perfil. No exemplo, o perfil aberto é o de Pessoa Exemplo.

Voltar leva ao Início.

### Cadastro

Sobrancelha **Cadastro**. Título: `Nova ficha visual`. Detalhe: `O botão apenas valida a tela. O Supabase não recebe este formulário.`

Campos:

- **Nome fictício.** Obrigatório, pelo menos 3 letras. Erro: `Informe um nome fictício com pelo menos 3 letras.`
- **Motivo da visita.** Livre. Dica: `Campo livre, só nesta sessão de tela.`

Botão: **Simular cadastro**. Se passar, aviso: `{nome} não foi cadastrado. A validação ficou apenas na tela.`

O futuro cadastro real, quando existir, pede paciente e responsável legal, valida no servidor e isola o registro na clínica. A tela de agora só mostra o formulário e a validação.

### Perfil

Cartão com ícone de pessoa, sobrancelha **Perfil**, nome, selo, horário, foco e nota.

Alerta em cartão de atenção: **Alerta fictício** — `Produto exemplo. Não é uma alergia real.`

Atalhos em pílulas: Anamnese, Odontograma, Mapa facial, Galeria.

Linha do tempo:

- 18/11/2026 — Consulta visual de avaliação da face.
- 02/12/2026 — Leitura do termo fictício de consentimento.
- 17/12/2026 — Retorno preparado somente para esta demonstração.

Voltar leva à lista.

---

## 8. Registro clínico

### Prontuário

Sobrancelha com o nome: **Pessoa Exemplo**. Título: **Prontuário**.

Cartão da queixa, em tom de atenção porque há alerta:

- Alerta fictício: `Produto exemplo. Marcado só para mostrar o destaque clínico.`
- Queixa: `Harmonizar a região malar e revisar a arcada superior, nesta prévia.`

Índice, cada linha com detalhe e a palavra **Abrir**:

| Seção | Detalhe |
| --- | --- |
| Anamnese | Formulário de exemplo |
| Histórico | Linha do tempo |
| Evolução | Nota local |
| Procedimentos | Tabela visual |
| Materiais | Lotes de exemplo |
| Odontograma | Arcada |
| Mapa facial | Esquema de regiões |

No tablet, queixa e índice ficam lado a lado. No celular, um embaixo do outro.

### Anamnese

Título: `Formulário completo de exemplo`. Detalhe: `Campos preenchidos com texto fictício. Não há botão de gravação.`

Blocos, de cima para baixo. Alergia usa fundo de atenção:

| Campo | Texto |
| --- | --- |
| Queixa principal | Ver, nesta prévia, a queixa no topo da ficha. |
| História médica | Nega condições reais. O texto mostra o bloco narrativo. |
| Condições sistêmicas | Nenhuma condição fictícia além do exemplo abaixo. |
| Alergias | Produto exemplo — selo de alerta, sem paciente real. |
| Medicamentos | Sem itens de exemplo. |
| Antecedentes odontológicos | Revisão visual da arcada superior, sem procedimento. |
| Hábitos | Não fumante na ficha de exemplo. |

Pai: prontuário.

### Histórico

Título: `Linha clínica de exemplo`. Quatro eventos inventados, em ordem, para mostrar densidade:

- 12/08/2026 — Abertura visual da ficha de Pessoa Exemplo.
- 18/11/2026 — Avaliação facial de demonstração, sem aplicação.
- 02/12/2026 — Termo fictício marcado como lido nesta prévia.
- 17/12/2026 — Revisão da arcada superior no odontograma local.

Fio vertical jade, ponto em cada data. Pai: prontuário.

Quando o histórico for real, correção clínica entra como adendo. O texto original permanece. A interface não oferece apagar nem substituir em silêncio.

### Evolução

Título: `Nota do retorno`. O texto pode ser editado e dura só enquanto a tela está aberta.

- **Subjetivo**, só leitura: `Pessoa Exemplo refere satisfação com o resultado visual anterior.`
- **Objetivo**, só leitura: `Simetria de exemplo preservada. Sem edema descrito.`
- **Plano demonstrativo**, editável, valor inicial: `Retorno visual sem intercorrência fictícia. Região malar apenas observada.`

Botão: **Manter nota nesta tela**. Depois do toque: `A nota continuou apenas nesta tela. Nenhum prontuário foi atualizado.`

Pai: prontuário.

### Procedimentos

Título: `Registros visuais`. Detalhe: `Nenhum destes itens foi executado ou cobrado.`

Tabela: Procedimento, Data, Estado.

| Procedimento | Data | Estado |
| --- | --- | --- |
| Avaliação facial | 18/11/2026 | Concluída na prévia |
| Mapeamento malar | 02/12/2026 | Somente desenho |
| Revisão de arcada | 17/12/2026 | Sem procedimento |

Pai: prontuário.

### Materiais e lotes

Título: `Produtos e lotes de exemplo`. Detalhe: `Quantidades ilustrativas. Não há estoque ligado a esta lista.`

Tabela: Produto, Lote, Validade, Quantidade.

| Produto | Lote | Validade | Quantidade |
| --- | --- | --- | --- |
| Ácido hialurônico exemplo | LOTE-DEMO-01 | 08/2027 | 2 seringas |
| Toxina botulínica exemplo | LOTE-DEMO-02 | 03/2027 | 1 frasco |
| Anestésico exemplo | LOTE-DEMO-03 | 01/2027 | 4 tubetes |

Pai: prontuário.

### Odontograma

Numeração FDI, duas arcadas de 16 dentes, roláveis na horizontal. Os dentes sobem um pouco em direção ao centro, para sugerir a curva.

Superior: 18 17 16 15 14 13 12 11 21 22 23 24 25 26 27 28.

Inferior: 48 47 46 45 44 43 42 41 31 32 33 34 35 36 37 38.

Marcas iniciais: 16 e 46 observados; 26 e 36 restaurados na prévia; o restante sem marca. Seleção inicial: 16.

Cada dente é um botão com o número, coroa e raiz. Selecionado: coroa jade. Restaurado: coroa sálvia. Observado: borda na cor de atenção. Sem marca: superfície branca e borda neutra.

Título muda para `Dente 16` (ou o número escolhido). Legenda: Sem marca, Observado, Restaurado na prévia, Selecionado.

Nota fixa: `A cor distingue o estado demonstrativo. Ela não diagnostica e não grava procedimento.`

Texto do dente selecionado:

- Observado: `Observado na prévia. Sem diagnóstico.`
- Restaurado: `Restaurado na prévia. Sem procedimento gravado.`
- Sem marca: `Sem marca nesta prévia.`

Estados nomeados: `Arcada vazia`, `Odontograma indisponível`.

Voltar ao prontuário.

### Mapa facial

Sobrancelha em tom de atenção: **Esquema não validado**.

Aviso sempre visível: `Esquema de regiões. A representação anatômica definitiva depende de validação clínica antes de qualquer uso. Não indica dose, produto ou aplicação.`

À esquerda, um rosto esquemático em sálvia: sobrancelha, olhos, nariz champanhe, boca. Pontos clicáveis. À direita, a lista das regiões. A região ativa ganha fundo sálvia e um cartão com a nota.

Regiões, nesta ordem, com o ponto em coordenadas de 0 a 1 (esquerda-topo é 0,0):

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

Seleção inicial: **Malar**. Nota de toda região: `Região nomeada para orientação visual. Sem dose, produto ou ponto de aplicação.`

O mapa não é coordenada anatômica validada. Não desenha agulha, dose nem produto.

Voltar ao prontuário.

---

## 9. Documentos

### Termos

Título: **Documentos da ficha**. Três itens. O toque abre a tela indicada.

| Documento | Estado | Tom | Pessoa | Abre |
| --- | --- | --- | --- | --- |
| Consentimento de harmonização | AGUARDANDO ASSINATURA | atenção | Pessoa Exemplo · demonstração | Consentimento |
| Orientação pós-visual | RASCUNHO | neutro | Pessoa Exemplo · demonstração | Editor |
| Ciência de imagem ilustrativa | ASSINADO | sucesso | Pessoa Exemplo · demonstração | Página documental |

Links calmos abaixo da lista: Fotografias, Antes e depois, Assinatura remota, Auditoria documental.

Voltar ao Início.

Texto-base do termo, usado no editor, no consentimento e na página:

```text
Termo de consentimento — versão demonstrativa

Pessoa Exemplo declara, somente nesta prévia, que leu a explicação visual do procedimento fictício de harmonização da região malar.

Este documento não identifica uma pessoa real, não coleta assinatura válida e não autoriza atendimento.

Profissional Exemplo · registro demonstrativo EX-0000.
```

### Galeria

Seis enquadramentos, sem arquivo de imagem. O selecionado ocupa um palco em sálvia com o nome e a legenda. Abaixo, mosaico. O azulejo ativo usa fundo da marca.

| Id | Nome | Legenda |
| --- | --- | --- |
| frente | Frente | Enquadramento facial de exemplo |
| perfil | Perfil | Contorno ilustrativo |
| sorriso | Sorriso | Arcada em repouso visual |
| malar | Malar | Região destacada no mapa |
| detalhe | Detalhe | Textura não fotográfica |
| retorno | Retorno | Comparação ainda sem imagem |

Cada azulejo diz `Sem fotografia real`. Link: **Comparar antes e depois**.

Quando houver foto de verdade, ela fica em armazenamento privado. A lista de pacientes não mostra a imagem. A tela nunca usa URL pública permanente.

### Antes e depois

Dois painéis lado a lado.

- Antes, sempre em sálvia: eyebrow **Antes**, título `Volume de exemplo`.
- Depois, começa em superfície branca: eyebrow **Depois**, título `Aguardando comparação`.

Botão **Mostrar o depois** pinta o painel direito com a cor da marca, eyebrow champanhe e título `Realce visual`. O título da página passa a `Depois, ainda ilustrativo`. O botão vira **Voltar ao antes**.

Detalhe fixo: `A troca altera só a cor do painel. Não há fotografia clínica.`

### Editor de termo

Título: `Termo em rascunho`. Detalhe: `As alterações desaparecem ao sair. Não existe versão publicada.`

Um campo multilinha começa com o texto-base. Ação: **Restaurar texto de demonstração**.

### Consentimento

Título: `Leitura fictícia`. Detalhe: `Marcar a ciência não gera aceite jurídico nem registra o evento.`

O texto do termo aparece num cartão. Botão: **Marcar ciência apenas na tela**. Depois do toque, o rótulo vira `Ciência visual marcada` e surge: `A marcação ficou neste aparelho, nesta tela, sem documento assinado.`

Link: **Ver traço na tela**.

O aceite real, no futuro, guarda versão do termo, momento, identificador e evidência de quem aceitou. A tela de agora não faz isso.

### Assinatura na tela

Título: `Traço sem validade`. Detalhe: `Desenhe com o dedo ou o mouse. O traço não é armazenado nem enviado.` Aviso: `Este traço não identifica Pessoa Exemplo e não conclui um termo.`

Área de desenho local. Soltar o dedo não envia nada. Voltar aos termos.

Assinatura desenhada, código de uso único e hash não são assinatura juridicamente válida. A interface não usa a palavra "assinado" para este traço. O selo ASSINADO da lista é estado visual de um documento de exemplo, acompanhado do aviso de que não há validade jurídica.

### Assinatura remota

Quatro passos, um número jade no passo atual:

1. A prévia mostra o termo na sala.
2. Um envio simulado apareceria para um contato fictício.
3. A pessoa exemplo abriria o link apenas nesta narrativa.
4. O consultório veria o retorno visual, sem documento válido.

Título: `Passo N de 4`. Detalhe: `Nenhuma mensagem é disparada. A Autentique permanece para a Fase 5.`

Botão **Avançar simulação**. No último passo, **Reiniciar narrativa**.

### Página documental

Não é um arquivo PDF. É uma página desenhada no aplicativo.

Sobrancelha **Documento**. Título: `Página 1 de 1`. Parágrafos do texto-base. Rodapé: `Isto é uma página desenhada no aplicativo, não um arquivo PDF aberto. Sem validade jurídica.`

Voltar aos termos.

O documento futuro, quando existir, terá hash SHA-256, QR verificável e histórico. Quem só lê o QR não vê o prontuário. Isso não entra nesta interface.

### Auditoria documental

Título: `Histórico documental de exemplo`. Detalhe: `A lista mostra como o rastro aparecerá. Ela não lê a tabela de auditoria.`

| Quando | O que aparece |
| --- | --- |
| 17/12/2026 · 09:10 | Página visual aberta na demonstração. |
| 17/12/2026 · 09:12 | Texto do termo exibido, sem download. |
| 17/12/2026 · 09:14 | Traço local iniciado e descartável. |
| 17/12/2026 · 09:15 | Nenhum evento foi escrito na auditoria real. |

A trilha real é só de acréscimo. A tela não tem editar nem apagar evento.

---

## 10. Configurações e perfil profissional

### Configurações da sessão

Seções:

1. **Minha conta.** Nome, papel e link **Perfil profissional**.
2. **Minha clínica.** Nome da clínica e papel nesta clínica.
3. **Aparência.** Texto: `O aplicativo acompanha o modo claro ou escuro do aparelho.` Se o modo for conhecido: `Neste momento, o aparelho está no modo claro.` ou `...escuro.`
4. **Segurança.** `Encerre a sessão neste aparelho quando terminar o atendimento.` Botão **Sair da conta**, que vira `Saindo da conta` enquanto espera. Falha: `Não foi possível encerrar a sessão. Tente novamente.`
5. **Informações.** Aplicativo `Prontuário Digital`, versão `0.1.0`, linha `Odontologia e harmonização orofacial.`

Sair limpa a sessão neste aparelho mesmo se o servidor não responder, e volta para Entrar.

### Perfil profissional de exemplo

Esta tela é visual. Ela não altera a sessão.

Título: **Profissional Exemplo**. Detalhe: `CRO demonstrativo EX-0000. Esta identidade não representa um conselho real.`

Dois indicadores: **HOF** / Harmonização visual, e **ODONTO** / Avaliação de arcada.

Cartão **Assinatura visual** com o nome em título e a frase `O traço abaixo é decorativo e não assina documento.`

### Preferências só da demonstração

Há uma composição de configurações do consultório exemplo, separada da sessão real:

- Aparência: claro ou escuro, seguindo o aparelho. Champanhe só como detalhe.
- Agenda visual: intervalo de exemplo de 30 minutos. Nenhum horário é publicado.
- Lembrete de que sair da conta continua apenas nas configurações autenticadas.

---

## 11. Estados que toda área clínica precisa mostrar

Estas telas existem para o frontend não esquecer o que acontece fora do caminho feliz. Elas usam os mesmos componentes do produto.

| Estado | O que a pessoa vê |
| --- | --- |
| Carregamento | Painel em espera, sem dados inventados no lugar do esqueleto |
| Vazio | Lista sem pessoas e a frase da agenda livre; um controle pode revelar um único horário de exemplo e voltar ao vazio |
| Erro | Lista interrompida, mensagem de falha e recuperação local |
| Confirmação | Uma decisão visual, com dois caminhos, sem efeito fora da tela |
| Busca | A mesma busca e os mesmos filtros da lista, só sobre os nomes fictícios |
| Formulário | Validação visual, sem persistência |
| Login visual | Campos de e-mail e senha inertes, com a frase de que a sessão real fica em Entrar |

Mensagens genéricas de ficha, quando a tela não definir as suas:

- Vazio: `Nada para mostrar` / `A lista ainda não tem registros.`
- Erro: `Não foi possível mostrar esta ficha` / `A leitura falhou nesta tela.`

---

## 12. Jornada que o frontend deve permitir percorrer

Um profissional já autenticado, na clínica atual, faz isto sem sair do desenho:

1. Lê o painel e abre Pessoa Exemplo pela próxima atenção ou pela agenda.
2. Vê alerta, atalhos e linha do tempo.
3. Entra no prontuário, lê a queixa e abre anamnese, histórico e evolução.
4. Na evolução, altera o plano e mantém a nota só naquela tela.
5. Vê a tabela de procedimentos e a de materiais.
6. No odontograma, seleciona outro dente e lê a marca.
7. No mapa, seleciona Malar e lê que não há dose nem produto.
8. Abre a galeria, escolhe um enquadramento e alterna antes e depois.
9. Abre o termo em espera, marca a ciência na tela e vê o traço sem guardar.
10. Percorre os quatro passos da assinatura remota e volta.
11. Abre a página documental e a trilha de auditoria.
12. Em Configurações, confere nome, papel e clínica, e sai.

O mesmo percurso no celular usa a barra inferior e Voltar. No tablet, a barra lateral permanece e o miolo ganha colunas.

---

## 13. Regras que o prompt de frontend deve repetir

1. Reproduzir Clinical Minimal: paleta, tipo, raios, espaço e componentes desta especificação. Não trocar por outro visual, não usar dourado como alerta e não usar sombra como linguagem principal.
2. Português do Brasil em todos os rótulos, erros e avisos. Manter as frases citadas quando a tela for a de exemplo.
3. Cinco abas autenticadas e as filhas desta lista. Não inventar dashboard financeiro, chat, estoque real nem agenda publicável.
4. Dados de exemplo exatamente nestas três pessoas, neste profissional e nestes documentos. Não usar nome, foto ou CRO reais.
5. Toda ação clínica local termina num aviso de que nada foi gravado, enviado ou assinado.
6. Login real é a única porta da sessão. A composição visual de login não autentica.
7. Sem conexão, nada clínico abre a partir do aparelho.
8. Lista de pacientes não mostra anamnese, foto nem documento. Foto clínica, quando um dia existir, não aparece em miniatura pública.
9. Mapa facial e odontograma não diagnosticam, não dosam e não gravam procedimento.
10. Tema claro e escuro seguem o aparelho.
11. Celular em uma coluna; a partir de 768 dp no lado menor, colunas e barra lateral.
12. Botões e abas têm nome acessível e estado selecionado.
13. Não colocar segredo, chave de servidor nem texto que finja criptografia, hash, QR ou assinatura válida.
14. Correção futura é adendo. A interface de histórico não tem botão de apagar.

---

## 14. O que pedir à outra IA

Peça um prompt que instrua a construção do frontend do Prontuário Digital com esta especificação como única fonte de comportamento e de aparência.

O prompt deve exigir:

- as telas e o mapa de navegação da seção 4;
- a jornada da seção 12, percorrível no celular e no tablet;
- os quatro estados da seção 11 em painel e lista;
- a paleta, o tipo e os componentes da seção 3;
- os textos de exemplo das seções 6 a 10, sem suavizar os avisos;
- as proibições da seção 13.

O prompt deve proibir:

- backend, banco, login novo, upload, câmera real, PDF gerado, QR, hash e envio de mensagem;
- copiar outro prontuário ou outro design system;
- tratar a demonstração como prontuário com valor clínico ou jurídico.

Critério de pronto do frontend: uma pessoa consegue, sem instrução externa, sair de Entrar, reconhecer o consultório de exemplo, abrir a ficha, percorrer registro e documentos, entender que nada foi gravado e sair em Configurações, tanto na largura de um celular (cerca de 390 dp) quanto na de um tablet (lado menor de pelo menos 768 dp), nos modos claro e escuro.
