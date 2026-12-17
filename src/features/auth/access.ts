export const GENERIC_CREDENTIAL_MESSAGE = 'E-mail ou senha incorretos.';
export const PASSWORD_RECOVERY_READY = false;
export const PASSWORD_RECOVERY_PENDING_MESSAGE =
  'A recuperação de senha ainda não está ativa. Falta confirmar o envio do e-mail, o endereço de retorno e a abertura do link no aplicativo.';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = ['administrador', 'profissional', 'funcionario'] as const;

export type ClinicRole = (typeof ROLES)[number];

export type BlockReason = 'sem-perfil' | 'perfil-inativo' | 'sem-clinica' | 'clinica-nao-autorizada';

export interface SessionSnapshot {
  userId: string;
  expiresAt: number | null;
}

export interface ProfileSnapshot {
  displayName: string;
  active: boolean;
}

export interface MembershipSnapshot {
  clinicId: string;
  clinicName: string;
  clinicActive: boolean;
  role: string;
  active: boolean;
}

export type AccessState =
  | { kind: 'loading' }
  | { kind: 'configuration'; message: string }
  | { kind: 'signed-out'; reason: 'absent' | 'expired' }
  | { kind: 'offline' }
  | { kind: 'blocked'; reason: BlockReason }
  | {
      kind: 'authorized';
      clinicId: string;
      clinicName: string;
      role: ClinicRole;
      displayName: string;
      authorizedClinicCount: number;
    };

export class NetworkError extends Error {
  constructor() {
    super('Falha de rede ao consultar o acesso.');
    this.name = 'NetworkError';
  }
}

export class UnauthorizedError extends Error {
  constructor() {
    super('Sessão recusada pelo servidor.');
    this.name = 'UnauthorizedError';
  }
}

export interface AccountSnapshot {
  profile: ProfileSnapshot | null;
  memberships: MembershipSnapshot[];
}

export interface SignInFieldErrors {
  email?: string;
  password?: string;
}

export type SignInResult =
  | { status: 'invalid-fields'; fields: SignInFieldErrors }
  | { status: 'invalid-credentials'; message: string }
  | { status: 'offline' }
  | { status: 'ignored' }
  | { status: 'accepted' };

export function validateSignInFields(email: string, password: string): SignInFieldErrors {
  const errors: SignInFieldErrors = {};
  const normalizedEmail = email.trim();

  if (!EMAIL_PATTERN.test(normalizedEmail) || normalizedEmail.length > 254) {
    errors.email = 'Informe um e-mail válido.';
  }

  if (password.trim().length === 0) {
    errors.password = 'Informe a senha.';
  }

  return errors;
}

export function mapAuthFailure(error: {
  message?: string;
  status?: number;
  name?: string;
} | null): 'network' | 'invalid-credentials' {
  if (!error) {
    return 'invalid-credentials';
  }

  const text = `${error.name ?? ''} ${error.message ?? ''}`.toLowerCase();
  if (
    error.status === 0 ||
    text.includes('network') ||
    text.includes('fetch') ||
    text.includes('timeout') ||
    text.includes('offline')
  ) {
    return 'network';
  }

  return 'invalid-credentials';
}

export function sessionNeedsRenewal(
  expiresAt: number | null,
  nowSeconds: number,
  skewSeconds = 60,
): boolean {
  if (expiresAt === null) {
    return false;
  }

  return expiresAt <= nowSeconds + skewSeconds;
}

export function isClinicRole(role: string): role is ClinicRole {
  return ROLES.some((candidate) => candidate === role);
}

export function decideAccess(
  account: AccountSnapshot,
  requestedClinicId: string | null,
): AccessState {
  if (!account.profile) {
    return { kind: 'blocked', reason: 'sem-perfil' };
  }

  if (!account.profile.active) {
    return { kind: 'blocked', reason: 'perfil-inativo' };
  }

  const allowed = account.memberships
    .filter(
      (membership) =>
        membership.active &&
        membership.clinicActive &&
        isClinicRole(membership.role) &&
        membership.clinicId.length > 0,
    )
    .sort((left, right) => left.clinicId.localeCompare(right.clinicId));

  if (requestedClinicId && !allowed.some((membership) => membership.clinicId === requestedClinicId)) {
    return { kind: 'blocked', reason: 'clinica-nao-autorizada' };
  }

  const selected = requestedClinicId
    ? allowed.find((membership) => membership.clinicId === requestedClinicId)
    : allowed[0];

  if (!selected || !isClinicRole(selected.role)) {
    return { kind: 'blocked', reason: 'sem-clinica' };
  }

  return {
    kind: 'authorized',
    clinicId: selected.clinicId,
    clinicName: selected.clinicName,
    role: selected.role,
    displayName: account.profile.displayName,
    authorizedClinicCount: allowed.length,
  };
}

export function authorizeClinic(access: AccessState, clinicId: string): boolean {
  return access.kind === 'authorized' && access.clinicId === clinicId;
}

export function replaceAccess(next: AccessState): AccessState {
  return next;
}

export async function resolveSessionAccess(
  deps: {
    nowSeconds: () => number;
    readSession: () => Promise<SessionSnapshot | null>;
    refreshSession: () => Promise<SessionSnapshot | null>;
    loadAccount: (userId: string) => Promise<AccountSnapshot>;
  },
  requestedClinicId: string | null = null,
): Promise<AccessState> {
  const current = await deps.readSession();
  if (!current) {
    return { kind: 'signed-out', reason: 'absent' };
  }

  let session = current;
  if (sessionNeedsRenewal(session.expiresAt, deps.nowSeconds())) {
    const renewed = await deps.refreshSession();
    if (!renewed) {
      return { kind: 'signed-out', reason: 'expired' };
    }
    session = renewed;
  }

  try {
    const account = await deps.loadAccount(session.userId);
    return decideAccess(account, requestedClinicId);
  } catch (error: unknown) {
    if (error instanceof UnauthorizedError) {
      return { kind: 'signed-out', reason: 'expired' };
    }
    return { kind: 'offline' };
  }
}

export function createRequestLock() {
  let pending = false;

  return {
    async run<T>(task: () => Promise<T>): Promise<T | { status: 'ignored' }> {
      if (pending) {
        return { status: 'ignored' };
      }

      pending = true;
      try {
        return await task();
      } finally {
        pending = false;
      }
    },
  };
}

export async function preparePasswordRecovery(
  email: string,
  sender?: (email: string) => Promise<void>,
): Promise<
  | { status: 'invalid-email'; message: string }
  | { status: 'pending-configuration'; message: string }
  | { status: 'sent' }
> {
  const errors = validateSignInFields(email, 'presente');
  if (errors.email) {
    return { status: 'invalid-email', message: errors.email };
  }

  if (PASSWORD_RECOVERY_READY && sender) {
    await sender(email.trim());
    return { status: 'sent' };
  }

  return { status: 'pending-configuration', message: PASSWORD_RECOVERY_PENDING_MESSAGE };
}

export async function performSignOut(signOut: () => Promise<void>): Promise<AccessState> {
  try {
    await signOut();
  } catch {
    // A limpeza local acontece mesmo quando o servidor não responde.
  }

  return { kind: 'signed-out', reason: 'absent' };
}

export function blockedMessage(reason: BlockReason): string {
  switch (reason) {
    case 'sem-perfil':
      return 'Sua conta ainda não tem um perfil autorizado.';
    case 'perfil-inativo':
      return 'Seu acesso está desativado.';
    case 'sem-clinica':
      return 'Sua conta não tem uma clínica ativa.';
    case 'clinica-nao-autorizada':
      return 'Você não tem acesso a esta clínica.';
  }
}

export function roleLabel(role: ClinicRole): string {
  switch (role) {
    case 'administrador':
      return 'Administrador';
    case 'profissional':
      return 'Profissional';
    case 'funcionario':
      return 'Funcionário';
  }
}
