import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { createAccountGateway } from '@/features/auth/account-gateway';
import {
  createRequestLock,
  GENERIC_CREDENTIAL_MESSAGE,
  NetworkError,
  performSignOut,
  resolveSessionAccess,
  validateSignInFields,
  type AccessState,
  type SignInResult,
} from '@/features/auth/access';
import { getSupabaseClient } from '@/lib/supabase/client';

interface AuthContextValue {
  access: AccessState;
  signIn: (email: string, password: string) => Promise<SignInResult>;
  signOut: () => Promise<void>;
  reload: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const CONFIG_MESSAGES = new Set([
  'Configuração pública do Supabase ausente.',
  'A chave informada não pode ser usada no aplicativo.',
  'A chave do aplicativo precisa ser a chave publicável.',
  'A URL aponta para um projeto que não pertence ao Prontuário Digital.',
  'A URL não é a do projeto exclusivo do Prontuário Digital.',
  'A URL do Supabase é inválida.',
  'A URL do Supabase precisa usar HTTPS.',
  'A URL do Supabase não tem o host esperado.',
]);

export function AuthProvider({ children }: { children: ReactNode }) {
  const lockRef = useRef(createRequestLock());
  const requestId = useRef(0);
  const [access, setAccess] = useState<AccessState>({ kind: 'loading' });

  const reload = useCallback(async () => {
    const currentRequest = ++requestId.current;
    try {
      const gateway = createAccountGateway();
      const next = await resolveSessionAccess({
        nowSeconds: () => Math.floor(Date.now() / 1000),
        readSession: () => gateway.readSession(),
        refreshSession: () => gateway.refreshSession(),
        loadAccount: (userId) => gateway.loadAccount(userId),
      });
      if (currentRequest === requestId.current) {
        setAccess(next);
      }
    } catch (error: unknown) {
      if (currentRequest === requestId.current) {
        setAccess(configurationState(error));
      }
    }
  }, []);

  useEffect(() => {
    let subscription: { unsubscribe: () => void } | null = null;
    const startup = setTimeout(() => {
      void reload();

      try {
        const client = getSupabaseClient();
        const { data } = client.auth.onAuthStateChange((event) => {
          if (event === 'SIGNED_OUT') {
            requestId.current += 1;
            setAccess({ kind: 'signed-out', reason: 'absent' });
            return;
          }
          if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
            void reload();
          }
        });
        subscription = data.subscription;
      } catch (error: unknown) {
        setAccess(configurationState(error));
      }
    }, 0);

    return () => {
      clearTimeout(startup);
      subscription?.unsubscribe();
    };
  }, [reload]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<SignInResult> => {
      const fields = validateSignInFields(email, password);
      if (fields.email || fields.password) {
        return { status: 'invalid-fields', fields };
      }

      const outcome = await lockRef.current.run(async () => {
        try {
          const gateway = createAccountGateway();
          await gateway.signIn(email, password);
          await reload();
          return { status: 'accepted' } satisfies SignInResult;
        } catch (error: unknown) {
          if (error instanceof NetworkError) {
            setAccess({ kind: 'offline' });
            return { status: 'offline' } satisfies SignInResult;
          }
          return {
            status: 'invalid-credentials',
            message: GENERIC_CREDENTIAL_MESSAGE,
          } satisfies SignInResult;
        }
      });

      if (outcome.status === 'ignored') {
        return { status: 'ignored' };
      }

      return outcome;
    },
    [reload],
  );

  const signOut = useCallback(async () => {
    requestId.current += 1;
    setAccess({ kind: 'signed-out', reason: 'absent' });
    try {
      const gateway = createAccountGateway();
      const next = await performSignOut(() => gateway.signOut());
      setAccess(next);
    } catch {
      setAccess({ kind: 'signed-out', reason: 'absent' });
    }
  }, []);

  const value = useMemo(
    () => ({ access, signIn, signOut, reload }),
    [access, reload, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = use(AuthContext);
  if (!value) {
    throw new Error('A autenticação precisa estar no layout do aplicativo.');
  }
  return value;
}

function configurationState(error: unknown): AccessState {
  if (error instanceof Error && CONFIG_MESSAGES.has(error.message)) {
    return { kind: 'configuration', message: error.message };
  }
  return { kind: 'offline' };
}
