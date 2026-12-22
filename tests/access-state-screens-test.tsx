import { render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import BlockedAccessScreen from '@/app/acesso-bloqueado';
import OfflineScreen from '@/app/indisponivel';
import { useAuth } from '@/features/auth/auth-provider';

jest.mock('@/features/auth/auth-provider', () => ({
  useAuth: jest.fn(),
}));

function renderScreen(node: React.ReactElement) {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 24, left: 0, right: 0, bottom: 16 },
      }}>
      {node}
    </SafeAreaProvider>,
  );
}

describe('telas de sessão excepcional', () => {
  test('mostra o bloqueio sem perfil e a ação de sair', async () => {
    jest.mocked(useAuth).mockReturnValue({
      access: { kind: 'blocked', reason: 'sem-perfil' },
      signIn: jest.fn(),
      signOut: jest.fn(async () => undefined),
      reload: jest.fn(async () => undefined),
    });

    await renderScreen(<BlockedAccessScreen />);

    expect(screen.getByRole('header', { name: 'Acesso bloqueado' })).toBeTruthy();
    expect(screen.getByText('Sua conta ainda não tem um perfil autorizado.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sair' })).toBeTruthy();
    expect(screen.queryByText('Pessoa Exemplo')).toBeNull();
  });

  test('mostra a interrupção de rede sem abrir dado clínico', async () => {
    jest.mocked(useAuth).mockReturnValue({
      access: { kind: 'offline' },
      signIn: jest.fn(),
      signOut: jest.fn(async () => undefined),
      reload: jest.fn(async () => undefined),
    });

    await renderScreen(<OfflineScreen />);

    expect(screen.getByRole('header', { name: 'Sem conexão' })).toBeTruthy();
    expect(
      screen.getByText(
        'Os dados clínicos ficam indisponíveis até a validação no servidor. Nada foi aberto a partir do aparelho.',
      ),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sair' })).toBeTruthy();
    expect(screen.queryByText('Pessoa Exemplo')).toBeNull();
  });
});
