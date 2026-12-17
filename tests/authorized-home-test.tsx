import { render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AuthorizedHomeScreen from '@/app/(app)/index';
import { useAuth } from '@/features/auth/auth-provider';
import type { AccessState } from '@/features/auth/access';

jest.mock('@/features/auth/auth-provider', () => ({
  useAuth: jest.fn(),
}));

const signOut = jest.fn(async () => undefined);

function authorized(overrides: Partial<Extract<AccessState, { kind: 'authorized' }>> = {}): AccessState {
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

function renderHome() {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 780 },
        insets: { top: 24, left: 0, right: 0, bottom: 16 },
      }}>
      <AuthorizedHomeScreen />
    </SafeAreaProvider>,
  );
}

describe('tela inicial profissional', () => {
  beforeEach(() => {
    signOut.mockClear();
    jest.mocked(useAuth).mockReturnValue({
      access: authorized(),
      signIn: jest.fn(),
      signOut,
      reload: jest.fn(),
    });
  });

  test('mostra nome, clínica, papel e o caminho para configurações', async () => {
    await renderHome();

    expect(screen.getByRole('header', { name: 'Admin Ensaio' })).toBeTruthy();
    expect(screen.getByText('Clinica Ensaio · Administrador')).toBeTruthy();
    expect(screen.getByText(/Bom dia|Boa tarde|Boa noite/)).toBeTruthy();
    expect(screen.getByText(/Dados fictícios, sem gravação/)).toBeTruthy();
    expect(screen.getAllByText('Pessoa Exemplo').length).toBeGreaterThan(0);
    expect(screen.queryByText(/paciente cadastrado/i)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Configurações' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Sair' })).toBeNull();
  });

  test('omite textos técnicos da fundação', async () => {
    await renderHome();

    for (const term of ['Expo', 'SDK', 'TypeScript', 'migration', 'fundação', 'banco de dados']) {
      expect(screen.queryByText(new RegExp(term, 'i'))).toBeNull();
    }
    expect(screen.queryByText(/não está ligada a um servidor/i)).toBeNull();
    expect(screen.queryByText('Implementado neste bloco')).toBeNull();
  });

  test('avisa quando a sessão tem mais de uma clínica', async () => {
    jest.mocked(useAuth).mockReturnValue({
      access: authorized({ authorizedClinicCount: 2 }),
      signIn: jest.fn(),
      signOut,
      reload: jest.fn(),
    });

    await renderHome();

    expect(screen.getByText(/troca de clínica ainda não está disponível/i)).toBeTruthy();
  });

  test('não desenha a área interna sem autorização', async () => {
    jest.mocked(useAuth).mockReturnValue({
      access: { kind: 'signed-out', reason: 'absent' },
      signIn: jest.fn(),
      signOut,
      reload: jest.fn(),
    });

    await renderHome();

    expect(screen.queryByText('Admin Ensaio')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Configurações' })).toBeNull();
  });
});
