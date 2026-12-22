# Fase 1.5 — Validação da API Autentique

Prova isolada pedida pelo tutor em 18/12/2026. O trabalho de GitHub, Vercel e do visual da Fase 2 fica pausado. A Fase 3 não começou. Os commits já existentes permanecem.

Nada neste experimento altera banco, RLS, autenticação, frontend, Vercel ou o remoto Git.

## Requisito comercial obrigatório (suporte Autentique, 18/12/2026)

**Planos comuns (ex.: Profissional) não autorizam revender o uso da Autentique dentro de um SaaS para terceiros.** Cada clínica/dentista que assina pelo produto **não** pode ser atendida de forma permanente por **uma única chave de API** da conta do desenvolvedor.

Alternativas indicadas pelo suporte:

| Via | Resumo |
| --- | --- |
| **A — OAuth 2.0** | Cada dentista/clínica **conecta a própria conta** Autentique e concede permissões à integração. |
| **B — Corporativo + revenda** | Contrato específico com **autorização de revenda**, **DPA** e **SLA** negociados; modelo centralizado com regras contratuais. |

**Regra de produto:** não planejar nem implementar “uma chave Profissional para todas as clínicas”. **Arquitetura preferencial:** OAuth 2.0 por clínica/dentista (homologação pendente). A chave da Fase 1.5 é **somente PoC técnica** na conta do desenvolvedor.

## Natureza da PoC (chave única já testada)

| O que a PoC comprova | O que a PoC **não** autoriza |
| --- | --- |
| GraphQL v2, multipart, `sandbox: true`, signatários e consultas | Uso multi-tenant com **token estático** da conta do integrador |
| Comportamento do titular da chave, e-mail, validação de `phone` | Cobrança, branding ou LGPD em nome de clínicas terceiras |
| Scripts isolados em `scripts/autentique-poc/` | Expor `AUTENTIQUE_*` no app ou no repositório |

**Token de API (painel → Perfil → API)** autentica **a conta dona da chave**. **OAuth 2.0** autoriza a integração a agir **em nome de outro usuário/conta** com escopos limitados — são mecanismos distintos ([OAuth 2.0](https://docs.autentique.com.br/api/integration-basics/oauth2)).

## O que a API é

A Autentique expõe GraphQL em `POST https://api.autentique.com.br/v2/graphql`. Não há API REST. A autenticação é `Authorization: Bearer`. A criação de teste usa o argumento fixo `sandbox: true`. O arquivo segue o envio multipart do GraphQL (campos `operations`, `map` com chave `file` e o binário em `file`), conforme os exemplos oficiais de criação de documento.

Fontes lidas em 18/12/2026:

- https://docs.autentique.com.br/api/2
- https://docs.autentique.com.br/api/2/mutations/criando-um-documento
- https://docs.autentique.com.br/api/2/mutations/assinando-um-documento
- https://docs.autentique.com.br/api/2/integracao/sandbox-testes
- https://docs.autentique.com.br/api/api-pricing

Mutation de criação em sandbox (resumo da documentação): `createDocument(sandbox: true, document: $document, signers: $signers, file: $file)` com `DocumentInput`, `[SignerInput!]!` e `Upload` obrigatórios. Documentos com `sandbox: true` não consomem créditos e são excluídos após alguns dias.

Na criação, um signatário com `email` + `action: SIGN` dispara solicitação por e-mail (documentação). Signatário só com `name` devolve `link` na resposta (`DELIVERY_METHOD_LINK` implícito). No mesmo `signers` é possível misturar e-mail e `phone` com `DELIVERY_METHOD_WHATSAPP` (exemplos oficiais).

**WhatsApp (documentação oficial):** para envio por WhatsApp, o signatário precisa de `phone` em formato internacional (ex.: `+5521999999998`), `action: SIGN` (ou outro papel) e **`delivery_method: "DELIVERY_METHOD_WHATSAPP"`**. A alternativa por SMS usa `DELIVERY_METHOD_SMS` no mesmo campo `phone`. Fonte: [Criando um documento](https://docs.autentique.com.br/api/2/mutations/criando-um-documento).

A mutation `signDocument` assina **somente** em nome do titular da chave de API, e exige que essa conta já figure entre os signatários do documento (documentação de assinatura via API).

## Chave

O token fica somente em `.env.local` no desenvolvedor, como `AUTENTIQUE_API_TOKEN` (o script também aceita `AUTENTIQUE_API_KEY`). Nenhuma chave é versionada, logada ou colocada no app.

Para configurar, o proprietário gera a chave em https://painel.autentique.com.br/perfil/api e grava somente em `.env` ou `.env.local`:

```text
AUTENTIQUE_API_TOKEN=
AUTENTIQUE_EMAIL_TESTE=
AUTENTIQUE_WHATSAPP_TESTE=
```

Legado aceito pelo script: `AUTENTIQUE_TELEFONE_TESTE` (mesmo papel que `AUTENTIQUE_WHATSAPP_TESTE`).

O arquivo `.env` / `.env.local` já é ignorado pelo Git. O nome não usa `EXPO_PUBLIC_`. A chave não entra no aplicativo, no bundle, nos logs nem neste relatório.

`AUTENTIQUE_EMAIL_TESTE` — dentista, endereço **autorizado** para teste. `AUTENTIQUE_WHATSAPP_TESTE` — paciente, **celular móvel** autorizado (11 dígitos nacionais após normalização: DDD + 9 começando com `9`; E.164 `+55…`). Fixo de 10 dígitos nacionais é **rejeitado** localmente para WhatsApp. Não acrescentar o dígito `9` artificialmente — usar número móvel real. Nenhum contato é gravado no repositório.

## Comandos

Os testes comuns do projeto não chamam a Autentique. A rede só acontece nos comandos manuais indicados abaixo (o script carrega `.env` e `.env.local` da raiz do projeto):

```text
node --experimental-strip-types scripts/autentique-poc/run.ts verificar
node --experimental-strip-types scripts/autentique-poc/run.ts provar-chave-invalida
node --experimental-strip-types scripts/autentique-poc/run.ts preparar-email
node --experimental-strip-types scripts/autentique-poc/run.ts preparar-teste4
node --experimental-strip-types scripts/autentique-poc/run.ts preparar-fluxo-clinico
node --experimental-strip-types scripts/autentique-poc/run.ts diagnosticar-documento <id>
node --experimental-strip-types scripts/autentique-poc/run.ts criar-sandbox --confirmar --sem-envio
node --experimental-strip-types scripts/autentique-poc/run.ts criar-sandbox --confirmar --com-email-teste --confirmar-envio
node --experimental-strip-types scripts/autentique-poc/run.ts criar-sandbox --cenario-clinico --dry-run
node --experimental-strip-types scripts/autentique-poc/run.ts criar-sandbox --confirmar --cenario-clinico --confirmar-envio
node --experimental-strip-types scripts/autentique-poc/run.ts consultar <id>
node --experimental-strip-types scripts/autentique-poc/run.ts preparar-whatsapp
```

- **TESTE 2:** `criar-sandbox --confirmar --sem-envio` — PDF fictício e signatário só com `name` (sem disparo configurado no payload).
- **TESTE 3 (preparação):** `preparar-email` — valida `AUTENTIQUE_EMAIL_TESTE` localmente, imprime resumo com e-mail mascarado e `envio: nao-executado`. **Não chama** `createDocument`.
- **TESTE 3 (execução futura):** só com os três flags `--confirmar --com-email-teste --confirmar-envio` (dispara criação sandbox com dentista por e-mail).
- `preparar-fluxo-clinico` — valida e-mail + telefone do `.env` e mostra o array `signers` para dentista (e-mail) e paciente (WhatsApp) no **mesmo** documento, sem rede.
- `diagnosticar-documento` — consulta somente leitura (`me` + `document` com `delivery_method`, `user`, `email_events`); saída mascarada.
- **TESTE 4 (preparação):** `preparar-teste4` — valida `AUTENTIQUE_EMAIL_TESTE` + `AUTENTIQUE_WHATSAPP_TESTE`, monta cenário **um documento / dois papéis** (dentista e-mail, paciente WhatsApp), analisa risco de titular extra, **sem rede**.
- `preparar-whatsapp` — só o paciente (WhatsApp), sem API; telefone mascarado na saída.
- **TESTE 4 (dry-run):** `criar-sandbox --cenario-clinico --dry-run` — valida PDF único + 2 signatários mascarados, notas de sandbox, **sem rede**.
- **TESTE 4 (execução futura):** `criar-sandbox --confirmar --cenario-clinico --confirmar-envio` — **não executado** nesta etapa; exige autorização explícita (risco de notificação real).

### Sandbox e notificações (documentação + evidências)

| Fonte | O que diz |
| --- | --- |
| [Sandbox/testes](https://docs.autentique.com.br/api/2/integracao/sandbox-testes) | `sandbox: true` → **não gasta créditos** de documento; exclusão após alguns dias. |
| Mesma página | **Não** afirma que e-mail ou WhatsApp deixam de ser enviados. |
| [Preços API](https://docs.autentique.com.br/api/api-pricing) | Fora do sandbox, cobra solicitação por **e-mail** e por **WhatsApp** por signatário. |
| TESTE 3 (sandbox) | `email_events.sent` vazio na consulta GraphQL; entrega não comprovada. |

**Conclusão para execução:** o dry-run **não chama** a API. A mutation real com `--confirmar-envio` pode disparar solicitações aos contatos do payload mesmo em sandbox; tratar como **possível notificação real** até prova em contrário.

## TESTE 4 — Cenário clínico (preparação + dry-run, 18/12/2026)

### Instruções exatas de configuração

1. Abra `.env.local` na raiz do projeto (já contém `AUTENTIQUE_API_TOKEN` e `AUTENTIQUE_EMAIL_TESTE`).
2. Adicione uma linha (número **seu**, autorizado para receber teste):

   ```text
   AUTENTIQUE_WHATSAPP_TESTE=11987654321
   ```

   Formatos aceitos na pré-validação: `11987654321`, `(11) 98765-4321`, `+5511987654321`. O script grava internamente `+55` + DDD + número.

3. Salve o arquivo (Ctrl+S).
4. Rode **somente** a pré-validação local:

   ```text
   node --experimental-strip-types scripts/autentique-poc/run.ts preparar-teste4
   ```

5. Sucesso esperado: **exit 0**, JSON com `teste: "TESTE_4_WHATSAPP"`, `envio: "nao-executado"`, `rede: false`, `phone_mascarado` no paciente, `cenario_clinico_unico` com **2** signatários no payload (dentista + paciente), `identidades_distintas: true`.

**Um único PDF fictício** e `createDocument(sandbox: true)` com `signers`:

1. Dentista — `email` + `DELIVERY_METHOD_EMAIL` (`AUTENTIQUE_EMAIL_TESTE`).
2. Paciente — `phone` + `DELIVERY_METHOD_WHATSAPP` (`AUTENTIQUE_WHATSAPP_TESTE` → E.164 `+55…`).

**Dry-run (autorizado nesta etapa):**

```text
node --experimental-strip-types scripts/autentique-poc/run.ts criar-sandbox --cenario-clinico --dry-run
```

Resultado **18/12/2026:** **exit 0**, `teste: TESTE_4_CENARIO_CLINICO`, `rede: false`, `pdf_valido: true` (722 bytes), 2 signatários mascarados (dentista `an***@gmail.com`, paciente `+55 (88) *****-75`), `assinaturas_possiveis_com_titular: 2` com aviso `titular_igual_dentista`.

**Execução sandbox posterior (somente com nova autorização explícita):**

```text
node --experimental-strip-types scripts/autentique-poc/run.ts criar-sandbox --confirmar --cenario-clinico --confirmar-envio
```

Condições: `AUTENTIQUE_API_TOKEN`, `AUTENTIQUE_EMAIL_TESTE` e `AUTENTIQUE_WHATSAPP_TESTE` válidos; ciência do aviso de possível e-mail/WhatsApp real; depois `consultar` / `diagnosticar-documento <id>`.

### Titular da conta e duplicidades

| Evidência | Comportamento |
| --- | --- |
| TESTE 2 (`name` apenas) | 2 assinaturas: titular da chave por e-mail + link por nome. |
| TESTE 3 (e-mail = titular) | 1 assinatura: sem duplicar e-mail no payload. |

**Recomendação para o cenário clínico:** manter `AUTENTIQUE_EMAIL_TESTE` igual ao e-mail da conta da chave (como no TESTE 3) para **evitar** um terceiro signatário por e-mail. O paciente WhatsApp permanece identidade distinta (canal telefone). Se o e-mail do dentista for **diferente** do titular, a pré-validação alerta `assinaturas_possiveis_com_titular: 3`.

### Resultados

| Item | Resultado |
| --- | --- |
| `preparar-teste4` | **PASSOU** (exit 0) após `AUTENTIQUE_WHATSAPP_TESTE` no `.env.local`. |
| `criar-sandbox --cenario-clinico --dry-run` | **PASSOU** (exit 0) em 18/12 com telefone ainda aceito localmente; após `telefoneCelularBrasileiroE164`, exige **móvel 11** — com fixo atual: `telefone-invalido` / exit 2 até configurar celular real. |
| Execução `--confirmar-envio` | **Tentativa 4B** em 18/12/2026 — **FALHOU** (validação `signers.1.phone`); sem ID persistido. |
| Rede / WhatsApp / novo documento | Dry-run: nenhum. **4B:** uma única `createDocument` — **rejeitada** pela API; **nenhum** novo documento na conta. |

### Limitações registradas

- Entrega e assinatura do TESTE 3 **não comprovadas**.
- Sandbox documentado **sem cobrança de documento**, mas **não garante** ausência de notificação por e-mail/WhatsApp.
- Titular automático: manter dentista = e-mail da conta reduz risco de 3ª assinatura por e-mail (evidência TESTE 2 vs TESTE 3); sem flag no payload para desligar titular.

## Diagnóstico — assinatura extra do titular da chave (TESTE 2)

**Pergunta:** por que o documento sandbox `24fc75eb0744679187d7905ab0da207fc32e62874b77a9f34` listou duas assinaturas se o payload do TESTE 2 enviou **apenas** um signatário fictício por `name`?

**Evidência (comando `diagnosticar-documento`, 18/12/2026, sem novo documento):**

| Assinatura | Origem no payload TESTE 2 | `delivery_method` | Vínculo com conta da chave | E-mail enviado (`email_events.sent`) |
| --- | --- | --- | --- | --- |
| 1 | **Não** enviada por nós | `DELIVERY_METHOD_EMAIL` | `user.email` = e-mail mascarado `an***@gmail.com`, igual a `me.email` da chave | `false` no sandbox consultado |
| 2 | Signatário fictício por `name` | `DELIVERY_METHOD_LINK` | sem `user` | `false`; `possui_link: true` |

**Conclusão:**

1. **Não foi causada pelo campo `email` do nosso payload** — o TESTE 2 não incluiu `email` nem `AUTENTIQUE_EMAIL_TESTE`.
2. **Comportamento da plataforma / titular da chave:** a primeira assinatura corresponde à **conta Autentique dona da chave de API** (`query me`), adicionada como signatário com entrega por e-mail. A documentação de `signDocument` exige que o titular da chave conste entre os signatários; na prática, a criação via chave já materializa esse papel sem repetirmos o e-mail no JSON.
3. **Opcionalidade:** a documentação pública de `createDocument` **não** documenta um flag no payload para suprimir esse signatário. Pode haver preferência no painel (organização / chaves de API); isso **não foi confirmado** nesta execução — se for obrigatório no produto, o fluxo clínico deve tratá-lo explicitamente (ex.: dentista = titular da chave **ou** signatário separado em `AUTENTIQUE_EMAIL_TESTE`, nunca duplicar sem intenção).
4. **Sandbox:** no documento consultado, **nenhuma** linha de `email_events` indicou envio (`email_enviado: false` nas duas assinaturas).

## TESTE 3 — Assinatura por e-mail

| Item | Status |
| --- | --- |
| Criação sandbox com e-mail | **PASSOU** — ver tabela de resultados; entrega/assinatura **não comprovadas**. |
| `preparar-email` | **PASSOU** (exit 0 após configurar `.env.local`). |

## Checagem prévia (TESTE 2)

| Risco | Avaliação |
| --- | --- |
| Cobrança de documento pago | Mitigado: `sandbox: true` na mutation (documentação: não gasta créditos). |
| E-mail / WhatsApp real por nosso payload | Mitigado no TESTE 2: `--sem-envio` sem e-mail/telefone no signatário enviado. |
| Dados clínicos reais | Mitigado: PDF e título apenas com a frase fictícia de integração. |
| Segredo no cliente | Mitigado: token só no processo Node do script, nunca `EXPO_PUBLIC_`. |

## Resultado desta execução

| Prova | Resultado |
| --- | --- |
| TESTE 1 — Conectividade autenticada | **PASSOU** (sessão atual). HTTP 200, sem erros GraphQL, duração ~379 ms, rate limit `60` / restante observado na resposta. |
| TESTE 2 — Criação sandbox | **PASSOU** (18/12/2026). HTTP 200, sem erros GraphQL, duração **866 ms**. ID: `24fc75eb0744679187d7905ab0da207fc32e62874b77a9f34`. |
| TESTE 2 — Consulta do documento | **PASSOU**. HTTP 200, **670 ms**; assinaturas presentes, nenhuma assinada. |
| TESTE 3 — Preparação e-mail | **PASSOU** (`preparar-email`, exit 0). |
| TESTE 3 — Criação sandbox com e-mail | **PASSOU** (18/12/2026). HTTP 200, **981 ms**, ID `b9115229b80e7ec7d018ea376ee3a5329b2a85231f488c4e5`, `sandbox: true`, 1 assinatura (`DELIVERY_METHOD_EMAIL`, destinatário = `AUTENTIQUE_EMAIL_TESTE` mascarado). `email_events.sent` não preenchido na consulta GraphQL (`email_enviado: false`); validar caixa de entrada manualmente. |
| Diagnóstico assinatura titular da chave | **REGISTRADO** (seção acima). |
| TESTE 4 — `preparar-teste4` | **PASSOU** (exit 0). |
| TESTE 4 — dry-run `--cenario-clinico` | **PASSOU** (exit 0); rede: false. |
| TESTE 4B — criação sandbox cenário clínico | **PASSOU** (18/12/2026, 2ª tentativa após celular 11 dígitos) — ver seção TESTE 4B. |
| Paciente por WhatsApp (envio real) | NÃO EXECUTADO |
| Envio e recebimento real | NÃO TESTADO |
| Webhooks | APENAS DOCUMENTADO |
| Chave ausente | PASSOU. O comando `verificar` parou com `CONFIG_AUSENTE` e não chamou a rede. |
| Chave inválida | PASSOU. Token fictício recebeu HTTP 401 (`http-401`). |
| E-mail, telefone e PDF inválidos | PASSOU no adaptador local |

Comandos registrados:

```text
node --experimental-strip-types scripts/autentique-poc/run.ts criar-sandbox --confirmar --sem-envio
node --experimental-strip-types scripts/autentique-poc/run.ts consultar 24fc75eb0744679187d7905ab0da207fc32e62874b77a9f34
node --experimental-strip-types scripts/autentique-poc/run.ts diagnosticar-documento 24fc75eb0744679187d7905ab0da207fc32e62874b77a9f34
node --experimental-strip-types scripts/autentique-poc/run.ts preparar-email
```

O webhook `document.finished` aparece na documentação de preços como entrega cobrada. Nenhum endpoint foi cadastrado e nenhum evento foi recebido.

## TESTE 4B — Execução autorizada (18/12/2026)

### Tentativa 1 — falha `signers.1.phone` (telefone 10 dígitos nacionais)

Autorização explícita do tutor para **uma única** `createDocument` com cenário clínico (dentista e-mail + paciente WhatsApp), contatos **somente** do `.env.local`. **Nenhuma** repetição automática da mutation após falha.

### Pré-verificações (todas PASSOU)

| # | Verificação | Resultado |
| --- | --- | --- |
| 1 | `AUTENTIQUE_API_TOKEN`, `AUTENTIQUE_EMAIL_TESTE`, `AUTENTIQUE_WHATSAPP_TESTE` presentes e válidos (formato local) | **Sim** — valores não registrados neste relatório |
| 2 | Documento fictício (`FRASE_DOCUMENTO` + PDF `%PDF-`) | **Sim** |
| 3 | Mutation fixa com `sandbox: true` | **Sim** (`MUTATION_CRIAR_SANDBOX`) |
| 4 | E-mail dentista = titular da chave (`query me` × `AUTENTIQUE_EMAIL_TESTE`) | **Sim** (`titular_igual_dentista`) |
| 5 | `criar-sandbox --cenario-clinico --dry-run` | **exit 0** |
| 6 | Payload: 2 signatários (dentista `DELIVERY_METHOD_EMAIL`, paciente `DELIVERY_METHOD_WHATSAPP`) | **Sim** — mascarados `an***@gmail.com`, `+55 (88) *****-75` |
| 7 | Documento 4B anterior | **Não** — IDs conhecidos TESTE 2/3 sem par e-mail+WhatsApp; listagem `documents` sem fictício com 2 métodos 4B |

### Criação (única tentativa)

Comando:

```text
node --experimental-strip-types scripts/autentique-poc/run.ts criar-sandbox --confirmar --cenario-clinico --confirmar-envio
```

| Campo | Valor |
| --- | --- |
| **Criação** | **FALHOU** |
| HTTP | **200** |
| Duração | **497 ms** |
| Erros GraphQL | `validation` — `signers.1.phone`: `must_be_a_valid_phone_number` |
| Documento ID | **null** (não criado) |
| Rate limit | `60` / restante `55` |

**Não executado após a falha:** reenvio, segunda mutation, assinatura manual, consulta com novo ID inexistente além da verificação de ausência de 4B.

### Consulta pós-falha (somente leitura)

Reconsultados os sandbox anteriores; **nenhum** novo ID de TESTE 4B. Perfis inalterados:

- `24fc75eb…` — 2 assinaturas: `EMAIL` + `LINK` (TESTE 2).
- `b9115229…` — 1 assinatura: `EMAIL` (TESTE 3).

### Resultado obrigatório TESTE 4B

| Item | Valor |
| --- | --- |
| Criação | **FALHOU** |
| Documento ID | — |
| HTTP | 200 |
| Sandbox | N/A (documento não materializado) |
| Signatários esperados | 2 (dentista e-mail, paciente WhatsApp) |
| Signatários encontrados na API | 0 (criação rejeitada) |
| Métodos de entrega | N/A |
| Notificações confirmadas | **Não** — documento não criado |
| Assinaturas | N/A |
| Ação manual sugerida | Configurar `AUTENTIQUE_WHATSAPP_TESTE` com **celular móvel real e autorizado** (11 nacionais, nono dígito `9`). **Não** acrescentar `9` artificialmente. |

### Causa raiz (investigação pós-falha)

| Fato | Evidência |
| --- | --- |
| `.env` tinha **10 dígitos nacionais** (DDD + 8, padrão fixo) | E.164 com **12** dígitos após `+`; doc oficial usa **13** (`+5554999999999`) |
| Payload na mutation era string E.164 limpa | Mesmo pipeline do dry-run; sem espaços ou caracteres invisíveis |
| API retornou `must_be_a_valid_phone_number` | Validação de **celular válido**, não só “dígitos” |
| Correção local | `telefoneCelularBrasileiroE164` + regressão em `tests/autentique-poc-test.ts` |

**Status após tentativa 1:** corrigido `AUTENTIQUE_WHATSAPP_TESTE` para 11 dígitos nacionais (mesmo celular, formato móvel BR).

### Tentativa 2 — execução final autorizada (18/12/2026)

**Pré-verificações:** token só em `.env.local`; `preparar-teste4` e dry-run **exit 0**; celular `+55` + DDD + 9 dígitos; dentista = titular; 2 signatários no payload; `sandbox: true` + PDF fictício; **nenhum** documento 4B pré-existente na listagem.

**Criação (única mutation):**

| Campo | Valor |
| --- | --- |
| **Criação** | **PASSOU** |
| HTTP | **200** |
| Duração | **997 ms** |
| Erros GraphQL | **nenhum** |
| Documento ID | `ac4334564362fcdea6e8a2ecd2dcc2acb95a970c1bde9f88f` |

**Consulta somente leitura** (`diagnosticar-documento` + `consultar`):

| Item | Resultado |
| --- | --- |
| `sandbox` | **true** |
| Total signatários | **2** (sem terceiro) |
| Signatário 1 | `DELIVERY_METHOD_EMAIL` — dentista mascarado `an***@gmail.com`; `assinado: false` |
| Signatário 2 | `DELIVERY_METHOD_WHATSAPP` — paciente; `assinado: false` |
| `email_enviado` (GraphQL `email_events.sent` no diagnóstico) | E-mail dentista: **false**; linha WhatsApp: **true** (indicador da API — **não** comprova leitura no app/canal; validar manualmente WhatsApp e caixa de e-mail) |
| Assinaturas concluídas | **Nenhuma** — ambas pendentes |

**Verificação manual sugerida:** checar se chegou solicitação no WhatsApp (`+55 (88) *****-75`) e no e-mail do dentista; confirmar que não houve cobrança indesejada em sandbox.

**Comando registrado:**

```text
node --experimental-strip-types scripts/autentique-poc/run.ts criar-sandbox --confirmar --cenario-clinico --confirmar-envio
node --experimental-strip-types scripts/autentique-poc/run.ts diagnosticar-documento ac4334564362fcdea6e8a2ecd2dcc2acb95a970c1bde9f88f
```

Após consulta: **parada** — sem reenvio, sem segunda criação, sem assinatura via API.

**Reautorização (mesma sessão):** nova ordem de execução 4B **não** disparou segunda `createDocument` — documento `ac433456…` ainda consultável (`sandbox: true`, 2 signatários); apenas `preparar-teste4`, dry-run e `diagnosticar-documento` (leitura).

### Verificação pós-assinatura manual — WhatsApp (18/12/2026)

**Evidência humana (sem PII):** o titular confirmou convite recebido no **WhatsApp**, abertura do documento fictício e conclusão com mensagem da Autentique **“Documento assinado com sucesso”**. Signatário por **e-mail** permanece **aguardando** (sem convite no Gmail — ver seção abaixo).

**Consulta somente leitura** (`diagnosticar-documento`, `consultar`, `signed.created_at`):

| # | Confirmação | Resultado |
| --- | --- | --- |
| 1 | Quantidade de signatários | **2** |
| 2 | WhatsApp (`DELIVERY_METHOD_WHATSAPP`) | **Assinado** na API (`assinado: true`); `signed_at` **2026-12-18T17:28:46Z** (UTC) |
| 3 | E-mail (`DELIVERY_METHOD_EMAIL`) | **Pendente** (`assinado: false`; `signed_at` ausente) |
| 4 | Eventos | Assinatura registrada GraphQL em `signed.created_at` só no signatário WhatsApp; `email_events.sent` no diagnóstico: e-mail **false**, WhatsApp **true** |
| 5 | Documento concluído | **Não** — `todos_assinaram: false` (1 de 2); permanece **parcialmente pendente** até o dentista/e-mail assinar |

Sandbox: **true**. Sem nova criação, reenvio ou assinatura via API nesta verificação.

**Entrega comprovada:** canal **WhatsApp** (convite + assinatura manual alinhada à API). **E-mail:** entrega/assinatura **não comprovadas** nesta PoC.

### Estado do signatário e-mail / dentista (18/12/2026)

**Evidência humana corrigida (sem PII):** o titular **não recebeu** convite no Gmail (`email_enviado: false`). O card do painel **não** oferece “Assinar” para o criador. `createLinkToSignature` no Altair retornou **`null`**.

**Conclusão da 2ª assinatura (18/12/2026):** o titular executou no Altair `signDocument(id: ac433456…)` (conta da chave). Consulta somente leitura logo depois: **ambos** `assinado: true` (e-mail e WhatsApp). Documento **2/2**. Sem nova criação nem reenvio.

**Consulta somente leitura** (`diagnosticar-documento`, queries com `signed_count` / `link`):

| Campo | Signatário e-mail (`DELIVERY_METHOD_EMAIL`) | Signatário WhatsApp |
| --- | --- | --- |
| `public_id` (para referência no painel/API) | `d9e45e11fb0411f1886b42010a2b6022` | `d9e91804fb0411f1886b42010a2b6022` |
| Assinado na API | **Não** | **Sim** (`signed_at` 2026-12-18T17:28:46Z) |
| `possui_link` / `short_link` na resposta de consulta | **false** | **false** |
| `email_enviado` (`email_events.sent`) | **false** | indicador **true** (canal WhatsApp) |

**Por que não chegou e-mail:** coerente com `email_enviado: false` no sandbox consultado — a API **não registrou** envio ao dentista; a documentação indica que `link.short_link` na criação/consulta é típico para signatário por **`name`**, enquanto signatário por **`email`** deveria receber o fluxo por e-mail ([criando um documento](https://docs.autentique.com.br/api/2/mutations/criando-um-documento)).

**Como concluir a 2ª assinatura (manual, sem nova criação nem reenvio solicitado ao Cursor):**

1. **Painel Autentique (recomendado):** entrar em [https://painel.autentique.com.br](https://painel.autentique.com.br) com a **mesma conta** da chave de API / e-mail do dentista; abrir **Documentos** → localizar o fictício *DOCUMENTO FICTÍCIO — TESTE DE INTEGRAÇÃO — SEM VALIDADE CLÍNICA* (ID `ac4334564362fcdea6e8a2ecd2dcc2acb95a970c1bde9f88f`, sandbox); usar **Assinar** / pendência do signatário e-mail enquanto logado como titular (o signatário e-mail está vinculado à conta: `usuario_conta_mascarado` = titular).

2. **`signDocument` (documentação):** a mutation [assinando um documento](https://docs.autentique.com.br/api/2/mutations/assinando-um-documento) assina **somente** em nome do **titular da chave** e exige que ele já figure entre os signatários — aplicável a esta PoC, mas **não executada** neste projeto por restrição de fase; o titular pode usar o **Altair** com sua chave se preferir via API (fora do app).

3. **Link individual (`createLinkToSignature`):** documentação prevê mutation `createLinkToSignature(public_id: …)` → `short_link` exclusivo do signatário ([Create signature link](https://docs.autentique.com.br/api/llms-full.txt)) — **não** é o mesmo que “reenviar e-mail”; é geração de link. Na **consulta** atual **não** há `short_link` materializado; gerar link seria **mutation** (titular no Altair, `public_id` do e-mail acima), se o painel não mostrar botão de assinatura.

**Proibido nesta investigação:** `createDocument`, reenvio de convites (`resend`), `signDocument` automático pelo repositório.

**Sandbox:** `true`.

## OAuth 2.0 — levantamento documental (sem implementação)

Fontes oficiais (leitura em 18/12/2026; **não** implementar até condições/contrato OAuth formal):

- [OAuth 2.0](https://docs.autentique.com.br/api/integration-basics/oauth2)
- [Criar aplicativo OAuth](https://docs.autentique.com.br/api/integration-basics/oauth2/creating-an-oauth-application)
- [Autorizar usuário](https://docs.autentique.com.br/api/2/integracao/oauth2/autorizando-um-usuario)
- [Obter e usar tokens](https://docs.autentique.com.br/api/integration-basics/oauth2/obtaining-and-using-tokens)
- [Erros e segurança OAuth](https://docs.autentique.com.br/api/integration-basics/oauth2/oauth-errors-and-security)

### Fluxo (Authorization Code + PKCE)

1. Backend cria `state`, `code_verifier`, `code_challenge` (S256) por tentativa; sessão temporária no servidor.
2. Redirecionar o navegador para `https://api.autentique.com.br/oauth/authorize` com `client_id`, `redirect_uri`, `response_type=code`, `scope`, `state`, `code_challenge`, `code_challenge_method=S256`.
3. Usuário autentica e consente **no Autentique** (nunca coletar senha Autentique no app).
4. Callback na `redirect_uri` com `code` + `state` (validar `state`; uso único do `code`).
5. Backend `POST https://api.autentique.com.br/oauth/token` (`application/x-www-form-urlencoded`): `grant_type=authorization_code`, `client_secret`, `code`, `redirect_uri`, `code_verifier`.
6. Resposta: `access_token` (**15 dias**), `refresh_token` (**365 dias**); GraphQL com `Authorization: Bearer <access_token>` no mesmo endpoint v2.
7. Renovação: `grant_type=refresh_token` no mesmo endpoint; **substituir par** access+refresh; lock contra refresh concorrente.
8. Revogação: documentação cita **revogar o aplicativo OAuth** (comprometimento ou descontinuação); desconexão por clínica no produto deve **apagar tokens** no servidor e orientar revogação no painel Autentique — **endpoint de revogação por usuário** não detalhado nesta leitura (confirmar com Autentique).

### Escopos publicados (máximo do app; usuário pode conceder subconjunto)

| Escopo | Uso |
| --- | --- |
| `user:read` | Dados da conta autorizada (`me`) |
| `documents:read` | Listar/consultar documentos |
| `documents:create` | `createDocument` (termos clínicos futuros) |
| `documents:update` | Editar documentos |

Solicitar apenas o necessário (ex.: create + read para fluxo de assinatura).

### Segregação por clínica (desenho Supabase — não implementado)

Proposta alinhada ao multi-clínica existente (`clinicas`, RLS, Edge Functions):

| Elemento | Onde | Notas |
| --- | --- | --- |
| `autentique_oauth` (tabela ou JSON criptografado) | Postgres, **por `clinica_id`** | `access_token`, `refresh_token`, `expires_at`, escopos concedidos, `autentique_user_id`, estado `conectado \| expirado \| revogado` |
| Segredos da **integração** | Edge Function env apenas | `CLIENT_ID`, `CLIENT_SECRET`, `REDIRECT_URI` — **não** por clínica |
| Callback OAuth | Rota HTTPS servidor (Edge Function + deep link app opcional) | Validar `state` atrelado a `clinica_id` + usuário autenticado Supabase |
| Chamadas GraphQL | Edge Function | Resolver `clinica_id` → carregar tokens → refresh se necessário → mutation/query |
| Auditoria | `auditoria_eventos` | Conectar/desconectar Autentique, falhas de refresh (sem logar tokens) |

Nenhuma migration, RLS ou código de produção foi alterado nesta diretriz.

## Comparação técnica: OAuth2 (A) × Corporativo revenda (B)

| Critério | A — OAuth2 por clínica | B — Corporativo + revenda |
| --- | --- | --- |
| **Conformidade com suporte** | Alinhado à indicação para SaaS multi-tenant | Alinhado se contrato de revenda vigente |
| **Identidade / cobrança Autentique** | Cada clínica na **própria** conta/plano | Plataforma central; repasse/contrato a negociar |
| **Segredos no backend** | Client Secret global + **N** pares de tokens (por clínica) | Tipicamente **uma** credencial de plataforma (ou conjunto limitado) |
| **UX** | Onboarding “Conectar Autentique” + consentimento | Transparente se revenda permitida |
| **Segregação documental** | Natural por conta Autentique do cliente | Depende de contrato (orgs, subcontas, DPA) |
| **Operação** | Refresh, reconexão, escopos parciais, PKCE | Menos fluxos OAuth; mais dependência comercial |
| **LGPD / DPA** | Clínica é controladora dos dados na Autentique; DPA integrador↔clínica + termos OAuth | DPA corporativo com Autentique costuma ser o ponto central |
| **Riscos** | Tokens por tenant, concorrência no refresh, desconexão | Sem revenda formal = bloqueio comercial; custo e SLA negociados |

## Confirmações oficiais ainda dependentes

| Tema | OAuth (A) | Corporativo (B) |
| --- | --- | --- |
| Autorização explícita de **revenda** / white-label | N/A (cada um usa conta própria) | Contrato, preço, limites de documentos |
| **DPA** saúde / subprocessador | Termos OAuth + papel do integrador | DPA e SLA negociados |
| **Sandbox** com OAuth (se existe) | Não testado | Idem |
| **Webhooks** no contexto OAuth (org do usuário) | Confirmar cadastro por conta conectada | Confirmar no contrato centralizado |
| **Branding** e-mail/WhatsApp ao paciente | Conta/plano da clínica | Depende do contrato de revenda |
| Notificações reais em `sandbox: true` | PoC usou API key | Idem PoC |
| Revogação **por conexão** (sem desativar app global) | Documentação parcial — confirmar com suporte | N/A |

## Revisão técnica de encerramento (18/12/2026, somente leitura)

Revisão executada **sem** `createDocument`, envio de mensagens, contratação ou deploy. Apenas `diagnosticar-documento` e `consultar` nos IDs já criados.

### Documentos sandbox ainda existentes

| ID | Existe na API | `sandbox` | Assinaturas | Estado (API) |
| --- | --- | --- | --- | --- |
| `24fc75eb0744679187d7905ab0da207fc32e62874b77a9f34` (TESTE 2) | **Sim** — HTTP 200 | `true` | 2 | Todas `assinado: false`; titular mascarado `DELIVERY_METHOD_EMAIL` + fictício `DELIVERY_METHOD_LINK` (`possui_link: true`) |
| `b9115229b80e7ec7d018ea376ee3a5329b2a85231f488c4e5` (TESTE 3) | **Sim** — HTTP 200 | `true` | 1 | `assinado: false`; `DELIVERY_METHOD_EMAIL` |

Consultas desta revisão: `diagnosticar-documento` (~688–1140 ms) e `consultar` (~434–538 ms), sem erros GraphQL.

### Eventos retornados pela API

| Campo / evento | TESTE 2 | TESTE 3 |
| --- | --- | --- |
| `email_events.sent` (`email_enviado` no diagnóstico) | `false` em ambas assinaturas | `false` |
| `signed` / `assinado` | `false` em todas | `false` |
| `viewed` / `rejected` | Não presentes na resposta resumida; tratadas como ausentes | Idem |

**Comprovado:** documentos consultáveis em sandbox, assinaturas pendentes, sem registro GraphQL de e-mail enviado nem assinatura concluída. **Não comprovado:** entrega real na caixa de entrada / WhatsApp (depende de confirmação comercial e teste manual).

### Testes automatizados da PoC

| Suíte | Resultado |
| --- | --- |
| `tests/autentique-poc-test.ts` | **7/7** testes passando (incl. rejeição de fixo 10 dígitos para WhatsApp; cenário clínico dry-run quando telefone válido) |
| `pnpm typecheck` | OK após correção de guarda de tipos em `montarDryRunCenarioClinico` |

### Segredos fora do Git e do frontend

| Verificação | Resultado |
| --- | --- |
| `src/` referencia Autentique | **Nenhuma** ocorrência |
| Arquivos `.env` versionados | Apenas `.env.example` (placeholders sem valores) |
| `.gitignore` | `.env`, `.env.*`, `.env*.local` ignorados |
| `git grep` por token / `AUTENTIQUE_API_TOKEN` | Sem correspondências em arquivos rastreados |
| Chave no app (`EXPO_PUBLIC_*`) | Teste unitário **rejeita** prefixo público; PoC lê só `process.env` local |

Token e contatos de teste permanecem **somente** em `.env.local` na máquina do desenvolvedor.

### Perguntas comerciais — atualização pós-suporte

**Respondido pelo suporte (18/12/2026):** planos comuns **não** permitem revenda SaaS; caminhos **OAuth2** ou **Corporativo** (revenda + DPA + SLA).

**Ainda pendentes:**

1. Em `sandbox: true`, há cobrança por **e-mail** e **WhatsApp** ou isenção total?
2. No sandbox, notificações são **reais** ou simuladas?
3. **Corporativo revenda:** tabela, mínimos, multi-org e branding sob contrato.
4. **OAuth:** taxas para apps parceiros, revisão do aplicativo, URLs de produção, escopos adicionais (webhooks).
5. **DPA/LGPD** modelo recomendado para SaaS de saúde em cada via (A vs B).
6. (Técnico) **Suprimir** signatário automático do titular da chave com API key / OAuth.
7. **Revogação** de acesso por clínica sem invalidar todo o app OAuth.

## Custos e limites lidos na documentação

O plano gratuito permite 10 documentos por mês e 10 requisições por minuto. A introdução da API também cita 60 requisições por minuto. Essa divergência precisa de confirmação com o suporte antes de depender de um dos números.

Sandbox não gera cobrança e os documentos de teste são apagados depois de alguns dias. Fora do sandbox, a tabela publicada cobra criação, e-mail, WhatsApp, SMS, consulta de documento e entrega de webhook. Nada foi contratado.

## Arquitetura preferencial — OAuth 2.0 (orientação oficial, 18/12/2026)

Cada **clínica ou dentista** conecta a **própria conta** Autentique (Authorization Code + PKCE; ver seção OAuth). **Proibido** em produto: uma chave única do plano Profissional para revender assinaturas a terceiros.

**Condição:** OAuth 2.0 é preferencial **até** confirmação comercial residual, registro do aplicativo OAuth, homologação técnica (callback, refresh, escopos) e DPA — **sem implementação no app/Supabase nesta fase**.

A PoC GraphQL em `scripts/autentique-poc/` e `tests/autentique-poc-test.ts` **permanece** como referência técnica (multipart, `sandbox: true`, signatários); em produção o Bearer virá do **access_token** OAuth por tenant, não de `AUTENTIQUE_API_TOKEN` global.

**Alternativa Corporativo + revenda** só se a estratégia de produto mudar explicitamente; não é o caminho preferencial atual.

## Consolidação e transição (18/12/2026)

### Validação local do celular (`AUTENTIQUE_WHATSAPP_TESTE`)

| Verificação | Resultado |
| --- | --- |
| Variável lida | `AUTENTIQUE_WHATSAPP_TESTE` (via `.env.local`) |
| Celular móvel BR (`telefoneCelularBrasileiroE164`) | **Não** — ainda compatível só com fixo de 10 dígitos nacionais na regra antiga |
| E.164 WhatsApp pronto para PoC | **Pendente** — configurar móvel real (11 nacionais, nono dígito `9`); **não** inventar dígito |

### Comandos desta consolidação (sem rede de criação)

```text
node --experimental-strip-types scripts/autentique-poc/run.ts preparar-teste4
node --experimental-strip-types scripts/autentique-poc/run.ts criar-sandbox --cenario-clinico --dry-run
```

| Comando | Resultado 18/12/2026 |
| --- | --- |
| `preparar-teste4` | **exit 2** — `telefone-invalido` |
| `criar-sandbox --cenario-clinico --dry-run` | **exit 2** — `telefone-invalido` |

Nenhum `createDocument`, envio ou mutation adicional. Testes já aprovados (TESTE 1–3, 4B diagnóstico, Jest 7/7) **não** foram repetidos.

### Pendências registradas antes da Fase 5

| Pendência | Tipo |
| --- | --- |
| **Homologação OAuth2** (app, callback, tokens por clínica, refresh, revogação) | Técnica + comercial |
| **TESTE 4B / WhatsApp + e-mail** | **PoC encerrada**: WhatsApp assinado no app; e-mail sem convite; 2ª assinatura via `signDocument` no Altair; API **2/2** |
| Entrega/assinatura real (e-mail sandbox TESTE 3; WhatsApp ainda não criado) | Operacional |
| Webhooks, DPA, sandbox/notificações, escopos finais | Comercial / Autentique |
| Implementação definitiva Edge + Supabase + UX “Conectar Autentique” | **Fase 5** (fora do escopo atual) |

## Parecer

**VIABILIDADE TÉCNICA BÁSICA COMPROVADA, INTEGRAÇÃO COMERCIAL COMPLETA AINDA NÃO HOMOLOGADA.**

**Comprovado (PoC):** GraphQL v2 autenticado; sandbox TESTE 2 e 3; diagnóstico titular; tentativa 4B e causa raiz; scripts e testes automatizados preservados; restrição de revenda; arquitetura OAuth registrada.

**Não homologado:** OAuth em produção; **e-mail** (entrega/assinatura do dentista no 4B); integração comercial/DPA completa; chave única descartada como modelo de produto — uso residual **somente** PoC local.

**PoC 4B:** documento sandbox **e-mail + WhatsApp** no mesmo `createDocument` — **aceito pela API**; **WhatsApp assinado** (manual + `signed_at` na API); documento **não** encerrado enquanto e-mail pendente.

**Transição:** Fase 1.5 consolidada para planejamento; próxima implementação Autentique na **Fase 5**, após pendências da tabela acima.