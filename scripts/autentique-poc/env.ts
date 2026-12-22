import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

function aplicarLinhasEnv(conteudo: string, sobrescrever: boolean): void {
  for (const linha of conteudo.split('\n')) {
    const texto = linha.trim();
    if (!texto || texto.startsWith('#')) {
      continue;
    }
    const indice = texto.indexOf('=');
    if (indice <= 0) {
      continue;
    }
    const chave = texto.slice(0, indice).trim();
    let valor = texto.slice(indice + 1).trim();
    if (
      (valor.startsWith('"') && valor.endsWith('"')) ||
      (valor.startsWith("'") && valor.endsWith("'"))
    ) {
      valor = valor.slice(1, -1);
    }
    if (sobrescrever || process.env[chave] === undefined) {
      process.env[chave] = valor;
    }
  }
}

/** Carrega `.env` e `.env.local` da raiz do app (somente no processo do script). */
export function carregarEnvProjeto(): void {
  const raiz = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
  for (const nome of ['.env', '.env.local'] as const) {
    const caminho = join(raiz, nome);
    if (existsSync(caminho)) {
      aplicarLinhasEnv(readFileSync(caminho, 'utf8'), nome === '.env.local');
    }
  }
}

export function obterChaveApi(): string | undefined {
  return process.env.AUTENTIQUE_API_TOKEN ?? process.env.AUTENTIQUE_API_KEY;
}