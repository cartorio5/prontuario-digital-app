/**
 * Configuração pública do cliente. Aceita só a URL e a chave publicável
 * do projeto exclusivo do Prontuário Digital. Recusa service_role e os
 * projetos já existentes de outros sistemas.
 */

export const PRONTUARIO_SUPABASE_PROJECT_REF = 'bxqgbsunyphlfbcmmrki';

const BLOCKED_PROJECT_REFS = new Set([
  'tsgawthdfjhbtqclzirv',
  'vmrqjalsrkxgmhxppwqj',
  'ownoahusolgobatrqvga',
]);

export interface SupabasePublicConfig {
  url: string;
  publishableKey: string;
  projectRef: string;
}

export interface SupabasePublicEnv {
  EXPO_PUBLIC_SUPABASE_URL?: string;
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
}

export function readSupabasePublicConfig(env: SupabasePublicEnv): SupabasePublicConfig {
  const rawUrl = env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '';
  const publishableKey = env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';

  if (!rawUrl || !publishableKey) {
    throw new Error('Configuração pública do Supabase ausente.');
  }

  if (isServerSecret(publishableKey)) {
    throw new Error('A chave informada não pode ser usada no aplicativo.');
  }

  if (!publishableKey.startsWith('sb_publishable_')) {
    throw new Error('A chave do aplicativo precisa ser a chave publicável.');
  }

  const url = normalizeSupabaseUrl(rawUrl);
  const projectRef = projectRefFromUrl(url);

  if (BLOCKED_PROJECT_REFS.has(projectRef)) {
    throw new Error('A URL aponta para um projeto que não pertence ao Prontuário Digital.');
  }

  if (projectRef !== PRONTUARIO_SUPABASE_PROJECT_REF) {
    throw new Error('A URL não é a do projeto exclusivo do Prontuário Digital.');
  }

  return { url, publishableKey, projectRef };
}

export function normalizeSupabaseUrl(rawUrl: string): string {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('A URL do Supabase é inválida.');
  }

  if (parsed.protocol !== 'https:') {
    throw new Error('A URL do Supabase precisa usar HTTPS.');
  }

  if (!parsed.hostname.endsWith('.supabase.co')) {
    throw new Error('A URL do Supabase não tem o host esperado.');
  }

  return `https://${parsed.hostname}`;
}

function projectRefFromUrl(url: string): string {
  return new URL(url).hostname.split('.')[0] ?? '';
}

function isServerSecret(key: string): boolean {
  if (key.startsWith('sb_secret_')) {
    return true;
  }

  const role = jwtRole(key);
  return role === 'service_role';
}

function jwtRole(key: string): string | null {
  const segment = key.split('.')[1];
  if (!segment) {
    return null;
  }

  try {
    const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
    const padLength = (4 - (padded.length % 4)) % 4;
    const json = globalThis.atob(padded + '='.repeat(padLength));
    const parsed: unknown = JSON.parse(json);
    if (typeof parsed !== 'object' || parsed === null || !('role' in parsed)) {
      return null;
    }
    return typeof parsed.role === 'string' ? parsed.role : null;
  } catch {
    return null;
  }
}
