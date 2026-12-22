import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import SettingsScreen from '@/app/(app)/configuracoes';
import type { AccessState, ClinicRole } from '@/features/auth/access';
import { useAuth } from '@/features/auth/auth-provider';
import { getDeviceLayout } from '@/lib/layout';

jest.mock('@/features/auth/auth-provider', () => ({
  useAuth: jest.fn(),
}));

const signOut = jest.fn(async () => undefined);

function authorized(
  overrides: Partial<Extract<AccessState, { kind: 'authorized' }>> = {},
): AccessState {
  return {
    kind: 'authorized',
    clinicId: 'ff503c96-1c37-42a9-8614-9e9cdbd4ed2e',
    clinicName: 'Clinica Ensaio',
    role: 'administrador',
    displayName: 'Admin Ensaio',
    authorizedClinicCount: 1,
    ...overrides,
  };
}

function mockAccess(access: AccessState) {
  jest.mocked(useAuth).mockReturnValue({
    access,
    signIn: jest.fn(),
    signOut,
    reload: jest.fn(),
  });
}

function renderSettings() {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 780 },
        insets: { top: 24, left: 0, right: 0, bottom: 16 },
      }}>
      <SettingsScreen />
    </SafeAreaProvider>,
  );
}

describe('configurações', () => {
  beforeEach(() => {
    signOut.mockReset();
    signOut.mockImplementation(async () => undefined);
    mockAccess(authorized());
  });

  test('mostra a conta e a clínica reais do administrador', async () => {
    await renderSettings();

    expect(screen.getByRole('header', { name: 'Admin Ensaio' })).toBeTruthy();
    expect(screen.getByText('Clinica Ensaio')).toBeTruthy();
    expect(screen.getAllByText('Administrador').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Prontuário Digital').length).toBeGreaterThan(0);
    expect(screen.getByText('0.1.0')).toBeTruthy();
    expect(screen.getByText(/acompanha o modo claro ou escuro/i)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Voltar ao início' })).toBeNull();
    expect(screen.queryByText('ff503c96-1c37-42a9-8614-9e9cdbd4ed2e')).toBeNull();
    expect(screen.queryByText(/paciente|senha|token|jwt|supabase|migration/i)).toBeNull();
  });

  test.each(['profissional', 'funcionario'] as const)(
    'mostra o papel %s sem dados de outra pessoa',
    async (role: ClinicRole) => {
      mockAccess(authorized({ role, displayName: 'Ana Costa', clinicName: 'Clinica Ensaio' }));
      await renderSettings();

      const expected = role === 'profissional' ? 'Profissional' : 'Funcionário';
      expect(screen.getByRole('header', { name: 'Ana Costa' })).toBeTruthy();
      expect(screen.getAllByText(expected).length).toBeGreaterThan(0);
      expect(screen.queryByText('Admin Ensaio')).toBeNull();
    },
  );

  test('não desenha a área interna sem sessão', async () => {
    mockAccess({ kind: 'signed-out', reason: 'absent' });
    await renderSettings();

    expect(screen.queryByText('Admin Ensaio')).toBeNull();
    expect(screen.queryByText('Minha conta')).toBeNull();
    expect(screen.queryByText('Minha clínica')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Sair da conta' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Voltar ao início' })).toBeNull();
  });

  test('não desenha a área interna com acesso bloqueado', async () => {
    mockAccess({ kind: 'blocked', reason: 'perfil-inativo' });
    await renderSettings();

    expect(screen.queryByText('Minha conta')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Sair da conta' })).toBeNull();
  });

  test('mostra falha de saída sem revelar credencial', async () => {
    signOut.mockRejectedValueOnce(new Error('falha de rede'));
    await renderSettings();

    fireEvent.press(screen.getByRole('button', { name: 'Sair da conta' }));

    expect(await screen.findByText('Não foi possível encerrar a sessão. Tente novamente.')).toBeTruthy();
    expect(screen.queryByText(/falha de rede/i)).toBeNull();
    expect(screen.queryByText(/senha|token|jwt|supabase/i)).toBeNull();
    expect(screen.getByRole('button', { name: 'Sair da conta' })).toBeEnabled();
  });

  test('trata celular deitado e tablet pela menor dimensão', () => {
    expect(getDeviceLayout(430, 932)).toBe('phone');
    expect(getDeviceLayout(932, 430)).toBe('phone');
    expect(getDeviceLayout(1024, 1366)).toBe('tablet');
  });

  test('sai uma vez e impede o segundo toque enquanto a sessão encerra', async () => {
    let finishSignOut: (value?: undefined) => void = () => undefined;
    signOut.mockImplementation(
      () =>
        new Promise<undefined>((resolve) => {
          finishSignOut = resolve;
        }),
    );
    await renderSettings();

    const button = screen.getByRole('button', { name: 'Sair da conta' });
    fireEvent.press(button);
    fireEvent.press(button);

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole('button', { name: 'Saindo da conta' })).toBeDisabled();

    await act(async () => {
      finishSignOut();
    });
  });
});
