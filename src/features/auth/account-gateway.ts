import type { SupabaseClient } from '@supabase/supabase-js';

import {
  NetworkError,
  UnauthorizedError,
  mapAuthFailure,
  type AccountSnapshot,
  type MembershipSnapshot,
  type ProfileSnapshot,
  type SessionSnapshot,
} from '@/features/auth/access';
import { getSupabaseClient } from '@/lib/supabase/client';

interface ProfileRow {
  id?: unknown;
  nome_exibicao?: unknown;
  ativo?: unknown;
}

interface ClinicRow {
  id?: unknown;
  nome?: unknown;
  ativa?: unknown;
}

interface MembershipRow {
  clinica_id?: unknown;
  papel?: unknown;
  ativo?: unknown;
  clinicas?: ClinicRow | ClinicRow[] | null;
}

export function createAccountGateway(client: SupabaseClient = getSupabaseClient()) {
  return {
    async readSession(): Promise<SessionSnapshot | null> {
      const { data, error } = await client.auth.getSession();
      if (error) {
        if (mapAuthFailure(error) === 'network') {
          throw new NetworkError();
        }
        return null;
      }
      return toSnapshot(data.session);
    },

    async refreshSession(): Promise<SessionSnapshot | null> {
      const { data, error } = await client.auth.refreshSession();
      if (error || !data.session) {
        return null;
      }
      return toSnapshot(data.session);
    },

    async signIn(email: string, password: string): Promise<SessionSnapshot> {
      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.session) {
        if (mapAuthFailure(error) === 'network') {
          throw new NetworkError();
        }
        throw new UnauthorizedError();
      }

      const snapshot = toSnapshot(data.session);
      if (!snapshot) {
        throw new UnauthorizedError();
      }
      return snapshot;
    },

    async signOut(): Promise<void> {
      const globalResult = await client.auth.signOut({ scope: 'global' });
      if (!globalResult.error) {
        return;
      }
      await client.auth.signOut({ scope: 'local' });
    },

    async loadAccount(userId: string): Promise<AccountSnapshot> {
      const profileResult = await client
        .from('usuarios_perfis')
        .select('id, nome_exibicao, ativo')
        .eq('id', userId)
        .maybeSingle();

      throwIfQueryFailed(profileResult.error);

      const linkResult = await client
        .from('clinica_usuarios')
        .select('clinica_id, papel, ativo, clinicas(id, nome, ativa)')
        .eq('usuario_id', userId)
        .eq('ativo', true);

      throwIfQueryFailed(linkResult.error);

      return {
        profile: toProfile(profileResult.data as ProfileRow | null),
        memberships: toMemberships(linkResult.data as MembershipRow[] | null),
      };
    },
  };
}

function toSnapshot(session: { user?: { id?: string }; expires_at?: number | null } | null): SessionSnapshot | null {
  const userId = session?.user?.id;
  if (!userId) {
    return null;
  }

  return {
    userId,
    expiresAt: typeof session?.expires_at === 'number' ? session.expires_at : null,
  };
}

function toProfile(row: ProfileRow | null): ProfileSnapshot | null {
  if (!row || typeof row.nome_exibicao !== 'string' || typeof row.ativo !== 'boolean') {
    return null;
  }

  return {
    displayName: row.nome_exibicao,
    active: row.ativo,
  };
}

function toMemberships(rows: MembershipRow[] | null): MembershipSnapshot[] {
  if (!rows) {
    return [];
  }

  return rows.flatMap((row) => {
    const clinic = oneClinic(row.clinicas);
    if (!clinic || typeof row.clinica_id !== 'string' || typeof row.papel !== 'string') {
      return [];
    }

    return [
      {
        clinicId: row.clinica_id,
        clinicName: clinic.nome,
        clinicActive: clinic.ativa,
        role: row.papel,
        active: row.ativo === true,
      },
    ];
  });
}

function oneClinic(value: ClinicRow | ClinicRow[] | null | undefined): { nome: string; ativa: boolean } | null {
  const row = Array.isArray(value) ? value[0] : value;
  if (!row || typeof row.nome !== 'string' || typeof row.ativa !== 'boolean') {
    return null;
  }

  return { nome: row.nome, ativa: row.ativa };
}

function throwIfQueryFailed(error: { message?: string; code?: string; status?: number } | null): void {
  if (!error) {
    return;
  }

  if (error.code === 'PGRST301' || error.status === 401) {
    throw new UnauthorizedError();
  }

  throw new NetworkError();
}
