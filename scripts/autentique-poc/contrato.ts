/**
 * Adaptadores da prova Autentique. Não conhecem a chave e não chamam a rede.
 * A mutation usa sandbox: true de forma fixa.
 */

export const ENDPOINT = 'https://api.autentique.com.br/v2/graphql';

export const FRASE_DOCUMENTO =
  'DOCUMENTO FICTÍCIO — TESTE DE INTEGRAÇÃO — SEM VALIDADE CLÍNICA';

export const MUTATION_CRIAR_SANDBOX = `
  mutation CriarDocumentoSandbox(
    $document: DocumentInput!
    $signers: [SignerInput!]!
    $file: Upload!
  ) {
    createDocument(
      sandbox: true
      document: $document
      signers: $signers
      file: $file
    ) {
      id
      name
      created_at
      signatures {
        public_id
        email
        action { name }
        link { short_link }
      }
    }
  }
`;

export const QUERY_VERIFICACAO = 'query Verificacao { __typename }';

export const QUERY_DOCUMENTO = `
  query Documento($id: UUID!) {
    document(id: $id) {
      id
      name
      created_at
      signatures {
        public_id
        email
        action { name }
        signed { created_at }
        viewed { created_at }
        rejected { created_at }
        link { short_link }
      }
    }
  }
`;

/** Campos extras para entender assinaturas implícitas (somente leitura). */
export const QUERY_DOCUMENTO_DIAGNOSTICO = `
  query DocumentoDiagnostico($id: UUID!) {
    document(id: $id) {
      id
      name
      sandbox
      created_at
      signatures {
        public_id
        name
        email
        delivery_method
        action { name }
        link { short_link }
        user { id name email phone }
        email_events {
          sent
          delivered
          opened
          refused
          reason
        }
        signed { created_at }
      }
    }
  }
`;

export const QUERY_CONTA_API = `
  query ContaApi {
    me {
      id
      name
      email
    }
  }
`;

export type AcaoSignatario = 'SIGN';
export type MetodoEntrega =
  | 'DELIVERY_METHOD_EMAIL'
  | 'DELIVERY_METHOD_WHATSAPP'
  | 'DELIVERY_METHOD_LINK';

export interface Signatario {
  action: AcaoSignatario;
  delivery_method?: MetodoEntrega;
  name?: string;
  email?: string;
  phone?: string;
}

/** Apenas `name` + `SIGN`: a API devolve o link na resposta e não dispara e-mail. */
export const NOME_SIGNATARIO_FICTICIO = 'Signatário fictício — teste integração';

export function signatarioSomenteNome(): Signatario {
  return {
    action: 'SIGN',
    name: NOME_SIGNATARIO_FICTICIO,
  };
}

export interface DocumentoSandbox {
  name: string;
}

export type ErroPreparo =
  | 'chave-ausente'
  | 'email-invalido'
  | 'telefone-invalido'
  | 'signatario-incompleto'
  | 'arquivo-invalido';

export function chaveUtilizavel(valor: string | undefined): boolean {
  const texto = valor?.trim() ?? '';
  if (texto.length < 20) {
    return false;
  }
  if (/\s/.test(texto)) {
    return false;
  }
  if (texto.startsWith('EXPO_PUBLIC_')) {
    return false;
  }
  return true;
}

export function emailDeTeste(valor: string | undefined): string | null {
  const texto = valor?.trim() ?? '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto) || texto.length > 254) {
    return null;
  }
  return texto;
}

/** `AUTENTIQUE_WHATSAPP_TESTE` tem prioridade; `AUTENTIQUE_TELEFONE_TESTE` é legado. */
export function lerTelefoneWhatsappTeste(
  env: Record<string, string | undefined> = process.env,
): string | undefined {
  return env.AUTENTIQUE_WHATSAPP_TESTE ?? env.AUTENTIQUE_TELEFONE_TESTE;
}

export function telefoneBrasileiro(valor: string | undefined): string | null {
  const digitos = (valor ?? '').replace(/\D/g, '');
  const local = digitos.startsWith('55') ? digitos.slice(2) : digitos;
  if (local.length < 10 || local.length > 11) {
    return null;
  }
  return `+55${local}`;
}

/**
 * Celular BR para WhatsApp/SMS na API Autentique (ex.: doc `+5554999999999`).
 * Rejeita fixo (10 dígitos nacionais: DDD + 8) aceito por `telefoneBrasileiro`.
 */
export function telefoneCelularBrasileiroE164(valor: string | undefined): string | null {
  const e164 = telefoneBrasileiro(valor);
  if (!e164) {
    return null;
  }
  const nacional = e164.slice(3);
  if (nacional.length !== 11) {
    return null;
  }
  if (nacional[2] !== '9') {
    return null;
  }
  return e164;
}

export function ehSignatario(valor: Signatario | ErroPreparo): valor is Signatario {
  return typeof valor !== 'string';
}

export function mascararTelefone(telefone: string | null | undefined): string | null {
  if (!telefone) {
    return null;
  }
  const digitos = telefone.replace(/\D/g, '');
  if (digitos.length < 4) {
    return '+55***';
  }
  const ddd = digitos.startsWith('55') ? digitos.slice(2, 4) : digitos.slice(0, 2);
  const fim = digitos.slice(-2);
  return `+55 (${ddd}) *****-${fim}`;
}

export function mascararEmail(email: string | null | undefined): string | null {
  if (!email) {
    return null;
  }
  const texto = email.trim();
  const arroba = texto.indexOf('@');
  if (arroba <= 0) {
    return '***';
  }
  const local = texto.slice(0, arroba);
  const dominio = texto.slice(arroba + 1);
  const prefixo = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2);
  return `${prefixo}***@${dominio}`;
}

export function signatarioEmail(email: string | undefined): Signatario | ErroPreparo {
  const endereco = emailDeTeste(email);
  if (!endereco) {
    return 'email-invalido';
  }
  return {
    action: 'SIGN',
    delivery_method: 'DELIVERY_METHOD_EMAIL',
    email: endereco,
  };
}

/** Dentista: envio por e-mail quando `createDocument` for autorizado com `--confirmar-envio`. */
export function signatarioDentistaEmail(email: string | undefined): Signatario | ErroPreparo {
  return signatarioEmail(email);
}

/** Paciente: WhatsApp no mesmo documento (array `signers` na criação). */
export function signatarioPacienteWhatsapp(
  telefone: string | undefined,
): Signatario | ErroPreparo {
  return signatarioWhatsapp(telefone);
}

export function signatariosDentistaPaciente(
  emailDentista: string | undefined,
  telefonePaciente: string | undefined,
): Signatario[] | ErroPreparo {
  const dentista = signatarioDentistaEmail(emailDentista);
  if (!ehSignatario(dentista)) {
    return dentista;
  }
  const paciente = signatarioPacienteWhatsapp(telefonePaciente);
  if (!ehSignatario(paciente)) {
    return paciente;
  }
  return [dentista, paciente];
}

export interface PreparoCenarioClinico {
  signatarios: Signatario[];
  identidades_distintas: boolean;
  assinaturas_previstas_payload: number;
  assinaturas_possiveis_com_titular: number;
  avisos_titular: string[];
  limitacoes: string[];
}

/** Lido na documentação sandbox (18/12/2026); não garante ausência de notificação. */
export const NOTAS_SANDBOX_NOTIFICACAO = [
  'Sandbox (oficial): createDocument com sandbox:true não gasta créditos de documento; registros são apagados após alguns dias.',
  'Sandbox (oficial): não descreve explicitamente se e-mail ou WhatsApp deixam de ser enviados na criação.',
  'Evidência Fase 1.5 — TESTE 3: consulta GraphQL não preencheu email_events.sent; caixa de entrada não comprovada aqui.',
  'Fora do sandbox: tabela de preços cobra solicitação por e-mail e por WhatsApp por signatário.',
  'Criação com e-mail + DELIVERY_METHOD_WHATSAPP no payload segue o fluxo normal de solicitação na documentação de signatários.',
];

/**
 * Monta o cenário dentista (e-mail) + paciente (WhatsApp) sem rede.
 * Titular da chave: na Fase 1.5, e-mail = titular evitou signatário extra (TESTE 3);
 * signatário só por `name` gerou titular + link (TESTE 2).
 */
export function prepararCenarioClinicoLocal(
  emailDentista: string | undefined,
  telefonePaciente: string | undefined,
  emailTitularConhecido: string | null = null,
): PreparoCenarioClinico | ErroPreparo {
  const lista = signatariosDentistaPaciente(emailDentista, telefonePaciente);
  if (!Array.isArray(lista)) {
    return lista;
  }
  const dentista = lista[0];
  const paciente = lista[1];
  const emailD = dentista.email?.trim().toLowerCase() ?? '';
  const avisos: string[] = [];
  let assinaturasComTitular = 2;

  if (emailTitularConhecido) {
    const titular = emailTitularConhecido.trim().toLowerCase();
    if (titular && titular !== emailD) {
      avisos.push(
        'titular_diferente_do_dentista: a API pode acrescentar signatário com e-mail do titular da chave (evidência TESTE 2).',
      );
      assinaturasComTitular = 3;
    } else if (titular && titular === emailD) {
      avisos.push(
        'titular_igual_dentista: e-mail do dentista coincide com o titular observado no TESTE 3; duplicata de e-mail no payload é improvável.',
      );
      assinaturasComTitular = 2;
    }
  } else {
    avisos.push(
      'titular_nao_comparado: defina AUTENTIQUE_EMAIL_TESTE igual ao e-mail da conta da chave se quiser evitar terceiro signatário por e-mail.',
    );
  }

  const limitacoes = [
    ...NOTAS_SANDBOX_NOTIFICACAO,
    'Documentação: phone exige delivery_method DELIVERY_METHOD_WHATSAPP (alternativa SMS: DELIVERY_METHOD_SMS).',
    'Pré-validação e dry-run não chamam createDocument nem disparam mensagens.',
  ];

  return {
    signatarios: lista,
    identidades_distintas: Boolean(emailD && paciente.phone),
    assinaturas_previstas_payload: lista.length,
    assinaturas_possiveis_com_titular: assinaturasComTitular,
    avisos_titular: avisos,
    limitacoes,
  };
}

export interface DryRunCenarioClinico {
  teste: 'TESTE_4_CENARIO_CLINICO';
  dry_run: true;
  sandbox: true;
  rede: false;
  envio: 'nao-executado';
  documento: DocumentoSandbox;
  pdf_tamanho_bytes: number;
  pdf_valido: boolean;
  signatarios_payload: Array<Record<string, unknown>>;
  analise_titular: Omit<PreparoCenarioClinico, 'signatarios' | 'limitacoes'>;
  sandbox_notificacoes: string[];
  condicoes_execucao: {
    comando: string;
    flags_obrigatorias: string[];
    aviso: string;
  };
}

export function montarDryRunCenarioClinico(
  emailDentista: string | undefined,
  telefonePaciente: string | undefined,
  pdfBytes: Uint8Array,
): DryRunCenarioClinico | ErroPreparo {
  const analise = prepararCenarioClinicoLocal(
    emailDentista,
    telefonePaciente,
    emailDeTeste(emailDentista),
  );
  if (typeof analise === 'string') {
    return analise;
  }
  const documento = documentoFicticio();
  const { signatarios: _lista, limitacoes: _lim, ...analiseTitular } = analise;
  return {
    teste: 'TESTE_4_CENARIO_CLINICO',
    dry_run: true,
    sandbox: true,
    rede: false,
    envio: 'nao-executado',
    documento,
    pdf_tamanho_bytes: pdfBytes.length,
    pdf_valido: arquivoPdfValido(pdfBytes),
    signatarios_payload: analise.signatarios.map((item, indice) => ({
      ordem: indice + 1,
      papel: indice === 0 ? 'dentista' : 'paciente',
      campos_api: Object.keys(signatarioParaApi(item)),
      ...resumoSignatarioPreparo(item),
    })),
    analise_titular: analiseTitular,
    sandbox_notificacoes: NOTAS_SANDBOX_NOTIFICACAO,
    condicoes_execucao: {
      comando:
        'node --experimental-strip-types scripts/autentique-poc/run.ts criar-sandbox --confirmar --cenario-clinico --confirmar-envio',
      flags_obrigatorias: ['--confirmar', '--cenario-clinico', '--confirmar-envio'],
      aviso:
        'Sem --dry-run. Autorização explícita necessária: sandbox não documenta bloqueio de WhatsApp/e-mail; pode haver notificação real aos contatos do payload.',
    },
  };
}

export function signatarioParaApi(signatario: Signatario): Record<string, unknown> {
  const registro: Record<string, unknown> = { action: signatario.action };
  if (signatario.name) {
    registro.name = signatario.name;
  }
  if (signatario.email) {
    registro.email = signatario.email;
  }
  if (signatario.phone) {
    registro.phone = signatario.phone;
  }
  if (signatario.delivery_method) {
    registro.delivery_method = signatario.delivery_method;
  }
  return registro;
}

export function resumoSignatarioPreparo(signatario: Signatario): Record<string, unknown> {
  return {
    action: signatario.action,
    delivery_method: signatario.delivery_method ?? null,
    name: signatario.name ?? null,
    email_mascarado: mascararEmail(signatario.email),
    phone_mascarado: mascararTelefone(signatario.phone),
  };
}

export function signatarioWhatsapp(telefone: string | undefined): Signatario | ErroPreparo {
  const numero = telefoneCelularBrasileiroE164(telefone);
  if (!numero) {
    return 'telefone-invalido';
  }
  return {
    action: 'SIGN',
    delivery_method: 'DELIVERY_METHOD_WHATSAPP',
    phone: numero,
  };
}

export function documentoFicticio(): DocumentoSandbox {
  return { name: FRASE_DOCUMENTO };
}

export function arquivoPdfValido(bytes: Uint8Array): boolean {
  if (bytes.length < 8) {
    return false;
  }
  const cabeca = String.fromCharCode(...bytes.slice(0, 5));
  return cabeca === '%PDF-';
}

export function redigir(texto: string, segredo: string | undefined): string {
  if (!segredo || segredo.length < 8) {
    return texto;
  }
  return texto.split(segredo).join('[redigido]');
}
