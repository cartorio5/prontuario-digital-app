import { createChunkedAuthStorage, createMemoryAuthStore } from '@/lib/supabase/auth-storage-chunks';
import {
  PRONTUARIO_SUPABASE_PROJECT_REF,
  normalizeSupabaseUrl,
  readSupabasePublicConfig,
} from '@/lib/supabase/public-config';

const publishableKey = 'sb_publishable_teste_local';

function config(url: string, key = publishableKey) {
  return readSupabasePublicConfig({
    EXPO_PUBLIC_SUPABASE_URL: url,
    EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key,
  });
}

function unsignedJwt(role: string): string {
  const encode = (value: unknown) =>
    btoa(JSON.stringify(value)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `${encode({ alg: 'none', typ: 'JWT' })}.${encode({ role })}.assinatura`;
}

describe('configuração pública do Supabase', () => {
  test('normaliza a URL para a origem do projeto exclusivo', () => {
    const result = config(`https://${PRONTUARIO_SUPABASE_PROJECT_REF}.supabase.co/rest/v1/`);

    expect(result.url).toBe(`https://${PRONTUARIO_SUPABASE_PROJECT_REF}.supabase.co`);
    expect(result.projectRef).toBe(PRONTUARIO_SUPABASE_PROJECT_REF);
    expect(normalizeSupabaseUrl(result.url)).toBe(result.url);
  });

  test('recusa chave de servidor, segredo e projetos de outros sistemas', () => {
    const allowedUrl = `https://${PRONTUARIO_SUPABASE_PROJECT_REF}.supabase.co`;

    expect(() => config(allowedUrl, 'sb_secret_nao_pode')).toThrow('não pode ser usada');
    expect(() => config(allowedUrl, unsignedJwt('service_role'))).toThrow('não pode ser usada');
    expect(() => config(allowedUrl, unsignedJwt('anon'))).toThrow('chave publicável');
    expect(() => config('https://tsgawthdfjhbtqclzirv.supabase.co')).toThrow(
      'não pertence ao Prontuário Digital',
    );
    expect(() => config('https://vmrqjalsrkxgmhxppwqj.supabase.co')).toThrow(
      'não pertence ao Prontuário Digital',
    );
    expect(() => config('https://ownoahusolgobatrqvga.supabase.co')).toThrow(
      'não pertence ao Prontuário Digital',
    );
    expect(() => config('https://outroprojeto.supabase.co')).toThrow('projeto exclusivo');
    expect(() => config('http://bxqgbsunyphlfbcmmrki.supabase.co')).toThrow('HTTPS');
    expect(() =>
      readSupabasePublicConfig({
        EXPO_PUBLIC_SUPABASE_URL: allowedUrl,
      }),
    ).toThrow('ausente');
  });
});

describe('persistência fatiada da sessão', () => {
  test('grava e recupera um valor maior que o limite do cofre', async () => {
    const storage = createChunkedAuthStorage(createMemoryAuthStore(), 8);
    const value = 'sessao-longa-de-autenticacao';

    await storage.setItem('sb-auth-token', value);

    expect(await storage.getItem('sb-auth-token')).toBe(value);
  });

  test('substitui fragmentos antigos quando a sessão volta a caber em um valor', async () => {
    const inner = createMemoryAuthStore();
    const storage = createChunkedAuthStorage(inner, 8);

    await storage.setItem('sb-auth-token', 'sessao-longa-de-autenticacao');
    await storage.setItem('sb-auth-token', 'curta');

    expect(await storage.getItem('sb-auth-token')).toBe('curta');
    expect(await inner.getItem('sb-auth-token.0')).toBeNull();
    expect(await inner.getItem('sb-auth-token.count')).toBeNull();
  });
});
