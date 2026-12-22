/**
 * Prova manual. Não participa do pnpm test.
 * Sem AUTENTIQUE_API_TOKEN nem AUTENTIQUE_API_KEY, os comandos autenticados param antes da rede.
 */
import { postDocumentoSandbox, postGraphql } from './cliente.ts';
import {
  QUERY_CONTA_API,
  QUERY_DOCUMENTO,
  QUERY_DOCUMENTO_DIAGNOSTICO,
  QUERY_VERIFICACAO,
  arquivoPdfValido,
  chaveUtilizavel,
  ehSignatario,
  lerTelefoneWhatsappTeste,
  mascararEmail,
  montarDryRunCenarioClinico,
  prepararCenarioClinicoLocal,
  resumoSignatarioPreparo,
  signatarioDentistaEmail,
  signatarioParaApi,
  signatarioSomenteNome,
  signatariosDentistaPaciente,
  signatarioWhatsapp,
} from './contrato.ts';
import { carregarEnvProjeto, obterChaveApi } from './env.ts';
import { pdfFicticio } from './pdf.ts';

carregarEnvProjeto();

function lerEnv(nome: string): string | undefined {
  return process.env[nome];
}

function parar(codigo: number): never {
  process.exit(codigo);
  throw new Error('encerrado');
}

function imprimir(resultado: {
  status: number;
  duracaoMs: number;
  erros: string[];
  limite: { limite: string | null; restante: string | null; retryAfter: string | null };
  dados: unknown;
}): void {
  const doc =
    resultado.dados && typeof resultado.dados === 'object'
      ? ('createDocument' in resultado.dados
          ? resultado.dados.createDocument
          : 'document' in resultado.dados
            ? resultado.dados.document
            : null)
      : null;
  const id =
    doc && typeof doc === 'object' && 'id' in doc ? String(doc.id) : null;
  const nome =
    doc && typeof doc === 'object' && 'name' in doc ? String(doc.name) : null;
  const assinaturas =
    doc &&
    typeof doc === 'object' &&
    'signatures' in doc &&
    Array.isArray(doc.signatures)
      ? doc.signatures.map((item: unknown) => {
          if (!item || typeof item !== 'object') {
            return null;
          }
          const assinatura = item as Record<string, unknown>;
          return {
            public_id: assinatura.public_id ?? null,
            name: assinatura.name ?? null,
            email_mascarado: mascararEmail(
              typeof assinatura.email === 'string' ? assinatura.email : null,
            ),
            assinado: Boolean(
              assinatura.signed &&
                typeof assinatura.signed === 'object' &&
                'created_at' in (assinatura.signed as object),
            ),
            possui_link: Boolean(
              assinatura.link &&
                typeof assinatura.link === 'object' &&
                'short_link' in (assinatura.link as object),
            ),
          };
        })
      : undefined;
  console.log(
    JSON.stringify({
      status: resultado.status,
      duracaoMs: resultado.duracaoMs,
      erros: resultado.erros,
      limite: resultado.limite,
      id,
      nome,
      assinaturas,
    }),
  );
}

async function exigirChave(): Promise<string> {
  const chave = obterChaveApi();
  if (!chaveUtilizavel(chave)) {
    console.log('CONFIG_AUSENTE');
    process.exit(2);
  }
  return chave ?? '';
}

async function principal(): Promise<void> {
  const comando = process.argv[2] ?? 'ajuda';

if (comando === 'ajuda') {
  console.log(
    'Comandos: preparar-teste4 | criar-sandbox --cenario-clinico --dry-run | criar-sandbox --confirmar --cenario-clinico --confirmar-envio | ...',
  );
  process.exit(0);
}

if (comando === 'provar-chave-invalida') {
  const resultado = await postGraphql('token-invalido-prova', QUERY_VERIFICACAO, undefined, {
    fetch: globalThis.fetch,
  });
  imprimir(resultado);
  process.exit(resultado.status === 200 && resultado.erros.length === 0 ? 1 : 0);
}

if (comando === 'verificar') {
  const chave = await exigirChave();
  imprimir(await postGraphql(chave, QUERY_VERIFICACAO, undefined, { fetch: globalThis.fetch }));
  process.exit(0);
}

if (comando === 'preparar-email') {
  const dentista = signatarioDentistaEmail(lerEnv('AUTENTIQUE_EMAIL_TESTE'));
  if (!ehSignatario(dentista)) {
    console.log(dentista);
    parar(2);
  }
  console.log(
    JSON.stringify({
      teste: 'TESTE_3_EMAIL',
      sandbox: true,
      envio: 'nao-executado',
      papel: 'dentista',
      signatario: resumoSignatarioPreparo(dentista),
      comando_futuro:
        'criar-sandbox --confirmar --com-email-teste --confirmar-envio',
    }),
  );
  process.exit(0);
}

if (comando === 'preparar-teste4') {
  const dentista = signatarioDentistaEmail(lerEnv('AUTENTIQUE_EMAIL_TESTE'));
  if (!ehSignatario(dentista)) {
    console.log(dentista);
    parar(2);
  }
  const whatsapp = signatarioWhatsapp(lerTelefoneWhatsappTeste(process.env));
  if (!ehSignatario(whatsapp)) {
    console.log(whatsapp);
    parar(2);
  }
  const cenario = prepararCenarioClinicoLocal(
    lerEnv('AUTENTIQUE_EMAIL_TESTE'),
    lerTelefoneWhatsappTeste(process.env),
    dentista.email ?? null,
  );
  if (!('signatarios' in cenario)) {
    console.log(cenario);
    parar(2);
  }
  console.log(
    JSON.stringify({
      teste: 'TESTE_4_WHATSAPP',
      sandbox: true,
      envio: 'nao-executado',
      rede: false,
      whatsapp_oficial: {
        delivery_method: 'DELIVERY_METHOD_WHATSAPP',
        phone_formato: 'E.164 +55DDNNNNNNNNN',
        doc:
          'https://docs.autentique.com.br/api/2/mutations/criando-um-documento',
      },
      paciente: resumoSignatarioPreparo(whatsapp),
      cenario_clinico_unico: {
        mesmo_documento: true,
        identidades_distintas: cenario.identidades_distintas,
        signatarios: cenario.signatarios.map((item, indice) => ({
          ordem: indice + 1,
          papel: indice === 0 ? 'dentista' : 'paciente',
          ...resumoSignatarioPreparo(item),
        })),
        assinaturas_previstas_payload: cenario.assinaturas_previstas_payload,
        assinaturas_possiveis_com_titular: cenario.assinaturas_possiveis_com_titular,
        avisos_titular: cenario.avisos_titular,
      },
      limitacoes: cenario.limitacoes,
      comando_futuro:
        'criar-sandbox --confirmar --cenario-clinico --confirmar-envio',
      comando_dry_run: 'criar-sandbox --cenario-clinico --dry-run',
    }),
  );
  process.exit(0);
}

if (comando === 'preparar-fluxo-clinico') {
  const signatarios = signatariosDentistaPaciente(
    lerEnv('AUTENTIQUE_EMAIL_TESTE'),
    lerTelefoneWhatsappTeste(process.env),
  );
  if (!Array.isArray(signatarios)) {
    console.log(signatarios);
    parar(2);
  }
  console.log(
    JSON.stringify({
      sandbox: true,
      envio: 'nao-executado',
      mesmo_documento: true,
      signatarios: signatarios.map((item, indice) => ({
        ordem: indice + 1,
        papel: indice === 0 ? 'dentista' : 'paciente',
        ...resumoSignatarioPreparo(item),
      })),
      nota: 'Documentação oficial permite e-mail e WhatsApp no mesmo array signers.',
    }),
  );
  process.exit(0);
}

if (comando === 'diagnosticar-documento') {
  const id = process.argv[3];
  if (!id) {
    console.log('ID_AUSENTE');
    process.exit(2);
  }
  const chave = await exigirChave();
  const conta = await postGraphql(chave, QUERY_CONTA_API, undefined, {
    fetch: globalThis.fetch,
  });
  const documento = await postGraphql(chave, QUERY_DOCUMENTO_DIAGNOSTICO, { id }, {
    fetch: globalThis.fetch,
  });
  const eu =
    conta.dados &&
    typeof conta.dados === 'object' &&
    'me' in conta.dados &&
    conta.dados.me &&
    typeof conta.dados.me === 'object'
      ? (conta.dados.me as Record<string, unknown>)
      : null;
  const doc =
    documento.dados &&
    typeof documento.dados === 'object' &&
    'document' in documento.dados
      ? (documento.dados.document as Record<string, unknown> | null)
      : null;
  const assinaturas = Array.isArray(doc?.signatures)
    ? (doc.signatures as Record<string, unknown>[]).map((item) => {
        const usuario =
          item.user && typeof item.user === 'object'
            ? (item.user as Record<string, unknown>)
            : null;
        const eventos =
          item.email_events && typeof item.email_events === 'object'
            ? (item.email_events as Record<string, unknown>)
            : null;
        return {
          public_id: item.public_id ?? null,
          name: item.name ?? null,
          email_mascarado: mascararEmail(
            typeof item.email === 'string' ? item.email : null,
          ),
          delivery_method: item.delivery_method ?? null,
          usuario_conta_mascarado: mascararEmail(
            typeof usuario?.email === 'string' ? usuario.email : null,
          ),
          possui_link: Boolean(
            item.link &&
              typeof item.link === 'object' &&
              'short_link' in (item.link as object),
          ),
          email_enviado: Boolean(eventos?.sent),
        };
      })
    : [];
  console.log(
    JSON.stringify({
      status: documento.status,
      duracaoMs: documento.duracaoMs + conta.duracaoMs,
      erros: [...conta.erros, ...documento.erros],
      conta_api: eu
        ? {
            id: eu.id ?? null,
            email_mascarado: mascararEmail(
              typeof eu.email === 'string' ? eu.email : null,
            ),
          }
        : null,
      documento: doc
        ? {
            id: doc.id ?? null,
            sandbox: doc.sandbox ?? null,
            total_assinaturas: assinaturas.length,
            assinaturas,
          }
        : null,
    }),
  );
  process.exit(documento.erros.length === 0 ? 0 : 1);
}

if (comando === 'criar-sandbox') {
  const semEnvio = process.argv.includes('--sem-envio');
  const comEmailTeste = process.argv.includes('--com-email-teste');
  const cenarioClinico = process.argv.includes('--cenario-clinico');
  const dryRun = process.argv.includes('--dry-run');
  const modos = [semEnvio, comEmailTeste, cenarioClinico].filter(Boolean).length;

  if (cenarioClinico) {
    const arquivo = pdfFicticio();
    const simulacao = montarDryRunCenarioClinico(
      lerEnv('AUTENTIQUE_EMAIL_TESTE'),
      lerTelefoneWhatsappTeste(process.env),
      arquivo,
    );
    if (typeof simulacao === 'string') {
      console.log(simulacao);
      parar(2);
    }
    if (dryRun) {
      console.log(JSON.stringify(simulacao));
      process.exit(0);
    }
    if (!process.argv.includes('--confirmar-envio')) {
      console.log('ENVIO_NAO_CONFIRMADO');
      process.exit(2);
    }
    if (!process.argv.includes('--confirmar')) {
      console.log('CONFIRMACAO_AUSENTE');
      process.exit(2);
    }
    const chave = await exigirChave();
    const lista = signatariosDentistaPaciente(
      lerEnv('AUTENTIQUE_EMAIL_TESTE'),
      lerTelefoneWhatsappTeste(process.env),
    );
    if (!Array.isArray(lista)) {
      console.log(lista);
      parar(2);
    }
    const signatarios = lista.map(signatarioParaApi);
    imprimir(
      await postDocumentoSandbox(chave, simulacao.documento, signatarios, arquivo, {
        fetch: globalThis.fetch,
      }),
    );
    process.exit(0);
  }

  if (!process.argv.includes('--confirmar')) {
    console.log('CONFIRMACAO_AUSENTE');
    process.exit(2);
  }
  if (modos !== 1) {
    console.log('MODO_CRIACAO_AUSENTE');
    process.exit(2);
  }
  const chave = await exigirChave();
  let signatarios: Record<string, unknown>[];
  if (semEnvio) {
    const ficticio = signatarioSomenteNome();
    signatarios = [{ action: ficticio.action, name: ficticio.name }];
  } else {
    if (!process.argv.includes('--confirmar-envio')) {
      console.log('ENVIO_NAO_CONFIRMADO');
      process.exit(2);
    }
    const dentista = signatarioDentistaEmail(lerEnv('AUTENTIQUE_EMAIL_TESTE'));
    if (!ehSignatario(dentista)) {
      console.log(dentista);
      parar(2);
    }
    signatarios = [signatarioParaApi(dentista)];
  }
  const arquivo = pdfFicticio();
  if (!arquivoPdfValido(arquivo)) {
    console.log('arquivo-invalido');
    process.exit(2);
  }
  imprimir(
    await postDocumentoSandbox(chave, documentoFicticio(), signatarios, arquivo, {
      fetch: globalThis.fetch,
    }),
  );
  process.exit(0);
}

if (comando === 'consultar') {
  const id = process.argv[3];
  if (!id) {
    console.log('ID_AUSENTE');
    process.exit(2);
  }
  const chave = await exigirChave();
  imprimir(await postGraphql(chave, QUERY_DOCUMENTO, { id }, { fetch: globalThis.fetch }));
  process.exit(0);
}

if (comando === 'preparar-whatsapp') {
  const telefone = signatarioWhatsapp(lerTelefoneWhatsappTeste(process.env));
  if (!ehSignatario(telefone)) {
    console.log(telefone);
    parar(2);
  }
  console.log(
    JSON.stringify({
      teste: 'TESTE_4_WHATSAPP',
      action: telefone.action,
      delivery_method: telefone.delivery_method,
      phone_mascarado: resumoSignatarioPreparo(telefone).phone_mascarado,
      envio: 'nao-executado',
      rede: false,
    }),
  );
  process.exit(0);
}

  console.log('COMANDO_DESCONHECIDO');
  process.exit(2);
}

void principal();
