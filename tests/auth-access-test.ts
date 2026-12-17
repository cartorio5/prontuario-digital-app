import {
  authorizeClinic,
  blockedMessage,
  createRequestLock,
  decideAccess,
  GENERIC_CREDENTIAL_MESSAGE,
  mapAuthFailure,
  NetworkError,
  PASSWORD_RECOVERY_READY,
  performSignOut,
  preparePasswordRecovery,
  resolveSessionAccess,
  roleLabel,
  sessionNeedsRenewal,
  validateSignInFields,
  type AccountSnapshot,
  type MembershipSnapshot,
  type SessionSnapshot,
} from '@/features/auth/access';

const now = 1_800_000_000;

function session(expiresAt: number | null): SessionSnapshot {
  return { userId: 'usuario-1', expiresAt };
}

function account(overrides: Partial<AccountSnapshot> = {}): AccountSnapshot {
  return {
    profile: { displayName: 'Admin Fundacao', active: true },
    memberships: [membership()],
    ...overrides,
  };
}

function membership(overrides: Partial<MembershipSnapshot> = {}): MembershipSnapshot {
  return {
    clinicId: 'clinica-a',
    clinicName: 'Clinica A',
    clinicActive: true,
    role: 'administrador',
    active: true,
    ...overrides,
  };
}

function resolver(options: {
  current?: SessionSnapshot | null;
  refreshed?: SessionSnapshot | null;
  account?: AccountSnapshot;
  load?: (userId: string) => Promise<AccountSnapshot>;
}) {
  const calls = { refresh: 0, load: 0 };
  const promise = resolveSessionAccess(
    {
      nowSeconds: () => now,
      readSession: async () => options.current ?? null,
      refreshSession: async () => {
        calls.refresh += 1;
        return options.refreshed ?? null;
      },
      loadAccount: async (userId) => {
        calls.load += 1;
        if (options.load) {
          return options.load(userId);
        }
        return options.account ?? account();
      },
    },
    null,
  );
  return { promise, calls };
}

describe('autenticação e acesso', () => {
  test('rejeita e-mail e senha inválidos antes de consultar o servidor', () => {
    expect(validateSignInFields('', '')).toEqual({
      email: 'Informe um e-mail válido.',
      password: 'Informe a senha.',
    });
    expect(validateSignInFields('sem-arroba', 'segredo')).toEqual({
      email: 'Informe um e-mail válido.',
    });
    expect(validateSignInFields('ana@example.test', '   ')).toEqual({
      password: 'Informe a senha.',
    });
  });

  test('traduz credencial incorreta para uma mensagem genérica', () => {
    expect(mapAuthFailure({ message: 'Invalid login credentials', status: 400 })).toBe(
      'invalid-credentials',
    );
    expect(GENERIC_CREDENTIAL_MESSAGE).toBe('E-mail ou senha incorretos.');
    expect(GENERIC_CREDENTIAL_MESSAGE).not.toContain('Invalid login');
  });

  test('trata sessão ausente sem consultar o perfil', async () => {
    const { promise, calls } = resolver({ current: null });

    await expect(promise).resolves.toEqual({ kind: 'signed-out', reason: 'absent' });
    expect(calls.load).toBe(0);
  });

  test('encerra sessão expirada quando a renovação falha', async () => {
    const { promise, calls } = resolver({
      current: session(now - 10),
      refreshed: null,
    });

    await expect(promise).resolves.toEqual({ kind: 'signed-out', reason: 'expired' });
    expect(calls.refresh).toBe(1);
    expect(calls.load).toBe(0);
    expect(sessionNeedsRenewal(now - 10, now)).toBe(true);
  });

  test('bloqueia usuário autenticado sem perfil', async () => {
    const { promise } = resolver({
      current: session(now + 3600),
      account: account({ profile: null, memberships: [] }),
    });

    await expect(promise).resolves.toEqual({ kind: 'blocked', reason: 'sem-perfil' });
  });

  test('bloqueia perfil desativado mesmo com vínculo antigo', async () => {
    const { promise } = resolver({
      current: session(now + 3600),
      account: account({ profile: { displayName: 'Inativo', active: false } }),
    });

    await expect(promise).resolves.toEqual({ kind: 'blocked', reason: 'perfil-inativo' });
    expect(blockedMessage('perfil-inativo')).toContain('desativado');
  });

  test('bloqueia usuário ativo sem clínica', async () => {
    const { promise } = resolver({
      current: session(now + 3600),
      account: account({ memberships: [] }),
    });

    await expect(promise).resolves.toEqual({ kind: 'blocked', reason: 'sem-clinica' });
  });

  test.each([
    ['administrador', 'Administrador'],
    ['profissional', 'Profissional'],
    ['funcionario', 'Funcionário'],
  ] as const)('autoriza o papel %s somente com clínica ativa', async (role, label) => {
    const { promise } = resolver({
      current: session(now + 3600),
      account: account({ memberships: [membership({ role })] }),
    });

    await expect(promise).resolves.toMatchObject({
      kind: 'authorized',
      role,
      clinicId: 'clinica-a',
    });
    expect(roleLabel(role)).toBe(label);
  });

  test('limpa a clínica autorizada ao sair, mesmo se o servidor falhar', async () => {
    let called = false;
    const next = await performSignOut(async () => {
      called = true;
      throw new NetworkError();
    });

    expect(called).toBe(true);
    expect(next).toEqual({ kind: 'signed-out', reason: 'absent' });
    expect(authorizeClinic(next, 'clinica-a')).toBe(false);
  });

  test('não reaproveita clínica local quando a rede falha', async () => {
    const previous = decideAccess(account(), null);
    const { promise } = resolver({
      current: session(now + 3600),
      load: async () => {
        throw new NetworkError();
      },
    });
    const next = await promise;

    expect(previous.kind).toBe('authorized');
    expect(next).toEqual({ kind: 'offline' });
    expect(authorizeClinic(next, 'clinica-a')).toBe(false);
  });

  test('recusa clínica que não veio do vínculo autorizado', () => {
    const access = decideAccess(account(), 'clinica-b');

    expect(access).toEqual({ kind: 'blocked', reason: 'clinica-nao-autorizada' });
    expect(authorizeClinic(decideAccess(account(), null), 'clinica-b')).toBe(false);
    expect(authorizeClinic(decideAccess(account(), null), 'clinica-a')).toBe(true);
  });

  test('mantém a recuperação de senha pendente e sem envio', async () => {
    const sender = jest.fn<Promise<void>, [string]>();

    await expect(preparePasswordRecovery('ana@example.test', sender)).resolves.toMatchObject({
      status: 'pending-configuration',
    });
    await expect(preparePasswordRecovery('invalido', sender)).resolves.toMatchObject({
      status: 'invalid-email',
    });
    expect(sender).not.toHaveBeenCalled();
    expect(PASSWORD_RECOVERY_READY).toBe(false);
  });

  test('renova a sessão perto do vencimento e só então consulta o acesso', async () => {
    const { promise, calls } = resolver({
      current: session(now + 30),
      refreshed: session(now + 3600),
      account: account({ memberships: [membership({ role: 'funcionario' })] }),
    });

    await expect(promise).resolves.toMatchObject({
      kind: 'authorized',
      role: 'funcionario',
    });
    expect(calls.refresh).toBe(1);
    expect(calls.load).toBe(1);
  });

  test('ignora um segundo envio enquanto o primeiro ainda corre', async () => {
    const lock = createRequestLock();
    let calls = 0;

    const first = lock.run(async () => {
      calls += 1;
      await new Promise((resolve) => setTimeout(resolve, 20));
      return 'ok';
    });
    const second = await lock.run(async () => {
      calls += 1;
      return 'outro';
    });

    expect(second).toEqual({ status: 'ignored' });
    await expect(first).resolves.toBe('ok');
    expect(calls).toBe(1);
  });

  test('classifica falha de rede sem repetir a mensagem do servidor', () => {
    expect(mapAuthFailure({ message: 'Failed to fetch', name: 'TypeError' })).toBe('network');
  });
});
