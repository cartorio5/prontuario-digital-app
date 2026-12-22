import { ENDPOINT, MUTATION_CRIAR_SANDBOX, redigir } from './contrato.ts';

export interface LimiteObservado {
  limite: string | null;
  restante: string | null;
  retryAfter: string | null;
}

export interface ResultadoGraphql {
  status: number;
  duracaoMs: number;
  dados: unknown;
  erros: string[];
  limite: LimiteObservado;
}

export interface Transporte {
  fetch: typeof fetch;
}

function lerLimite(headers: Headers): LimiteObservado {
  return {
    limite: headers.get('x-ratelimit-limit') ?? headers.get('ratelimit-limit'),
    restante: headers.get('x-ratelimit-remaining') ?? headers.get('ratelimit-remaining'),
    retryAfter: headers.get('retry-after'),
  };
}

export async function postGraphql(
  chave: string,
  query: string,
  variables: Record<string, unknown> | undefined,
  transporte: Transporte,
): Promise<ResultadoGraphql> {
  const inicio = Date.now();
  const response = await transporte.fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${chave}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ query, variables }),
  });
  const bruto = await response.text();
  const texto = redigir(bruto, chave);
  let dados: unknown = null;
  let erros: string[] = [];
  try {
    const corpo = JSON.parse(texto) as { data?: unknown; errors?: { message?: string }[] };
    dados = corpo.data ?? null;
    erros = (corpo.errors ?? []).map((erro) => {
      const mensagem = erro.message ?? 'erro-graphql';
      const ext =
        erro && typeof erro === 'object' && 'extensions' in erro
          ? JSON.stringify((erro as { extensions?: unknown }).extensions)
          : '';
      return ext && ext !== '{}' ? `${mensagem} (${ext})` : mensagem;
    });
  } catch {
    erros = [response.ok ? 'resposta-nao-json' : `http-${response.status}`];
  }
  if (!response.ok && erros.length === 0) {
    erros = [`http-${response.status}`];
  }

  return {
    status: response.status,
    duracaoMs: Date.now() - inicio,
    dados,
    erros,
    limite: lerLimite(response.headers),
  };
}

export async function postDocumentoSandbox(
  chave: string,
  documento: { name: string },
  signatarios: Record<string, unknown>[],
  arquivo: Uint8Array,
  transporte: Transporte,
): Promise<ResultadoGraphql> {
  const operations = {
    query: MUTATION_CRIAR_SANDBOX,
    variables: { document: documento, signers: signatarios, file: null },
  };
  const formulario = new FormData();
  formulario.append('operations', JSON.stringify(operations));
  formulario.append('map', JSON.stringify({ file: ['variables.file'] }));
  formulario.append(
    'file',
    new Blob([arquivo], { type: 'application/pdf' }),
    'documento-ficticio.pdf',
  );

  const inicio = Date.now();
  const response = await transporte.fetch(ENDPOINT, {
    method: 'POST',
    headers: { Authorization: `Bearer ${chave}`, Accept: 'application/json' },
    body: formulario,
  });
  const texto = redigir(await response.text(), chave);
  let dados: unknown = null;
  let erros: string[] = [];
  try {
    const corpo = JSON.parse(texto) as { data?: unknown; errors?: { message?: string }[] };
    dados = corpo.data ?? null;
    erros = (corpo.errors ?? []).map((erro) => {
      const mensagem = erro.message ?? 'erro-graphql';
      const ext =
        erro && typeof erro === 'object' && 'extensions' in erro
          ? JSON.stringify((erro as { extensions?: unknown }).extensions)
          : '';
      return ext && ext !== '{}' ? `${mensagem} (${ext})` : mensagem;
    });
  } catch {
    erros = [`http-${response.status}`];
  }
  if (!response.ok && erros.length === 0) {
    erros = [`http-${response.status}`];
  }
  return {
    status: response.status,
    duracaoMs: Date.now() - inicio,
    dados,
    erros,
    limite: lerLimite(response.headers),
  };
}
