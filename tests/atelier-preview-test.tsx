import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AuthorizedHomeScreen from '@/app/(app)/index';
import AtelierPreviewScreen from '@/app/atelier';
import { DEMONSTRATION_LABEL } from '@/features/atelier/fixtures';
import { useAuth } from '@/features/auth/auth-provider';
import { visibleDestinations } from '@/features/shell/destinations';

jest.mock('@/features/auth/auth-provider', () => ({
  useAuth: jest.fn(),
}));

jest.mock('expo-router', () => ({
  router: { back: jest.fn(), push: jest.fn() },
  Head: ({ children }: { children?: unknown }) => children ?? null,
}));

function renderPreview() {
  jest.mocked(useAuth).mockReturnValue({
    access: {
      kind: 'authorized',
      clinicId: 'ff503c96-1c37-42a9-8614-9e9cdbd4ed2e',
      clinicName: 'Clinica Ensaio',
      role: 'administrador',
      displayName: 'Admin Ensaio',
      authorizedClinicCount: 1,
    },
    signIn: jest.fn(),
    signOut: jest.fn(async () => undefined),
    reload: jest.fn(async () => undefined),
  });

  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 780 },
        insets: { top: 24, left: 0, right: 0, bottom: 16 },
      }}>
      <AtelierPreviewScreen />
    </SafeAreaProvider>,
  );
}

describe('prévia visual isolada', () => {
  test('marca a demonstração e não entra na navegação real', async () => {
    await renderPreview();

    expect(screen.getByText(DEMONSTRATION_LABEL)).toBeTruthy();
    expect(screen.getByText('Pessoa Exemplo')).toBeTruthy();
    expect(screen.getByText(/não gravam dados/i)).toBeTruthy();
    expect(visibleDestinations().some((item) => item.routeName === 'atelier')).toBe(false);
  });

  test('filtra a lista fictícia sem oferecer gravação', async () => {
    await renderPreview();

    await act(async () => {
      fireEvent.changeText(screen.getByLabelText('Busca de demonstração'), 'Modelo');
    });

    expect(screen.queryByText('Pessoa Exemplo')).toBeNull();
    expect(screen.getByText('Pessoa Modelo')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /salvar|cadastrar|assinar/i })).toBeNull();
  });

  test('a tela inicial não importa a demonstração', async () => {
    jest.mocked(useAuth).mockReturnValue({
      access: {
        kind: 'authorized',
        clinicId: 'ff503c96-1c37-42a9-8614-9e9cdbd4ed2e',
        clinicName: 'Clinica Ensaio',
        role: 'administrador',
        displayName: 'Admin Ensaio',
        authorizedClinicCount: 1,
      },
      signIn: jest.fn(),
      signOut: jest.fn(),
      reload: jest.fn(),
    });

    await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 360, height: 780 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}>
        <AuthorizedHomeScreen />
      </SafeAreaProvider>,
    );

    expect(screen.getAllByText('Pessoa Exemplo').length).toBeGreaterThan(0);
    expect(screen.getByText(/Dados fictícios, sem gravação/)).toBeTruthy();
    expect(visibleDestinations().some((item) => item.routeName === 'atelier')).toBe(false);
  });
});
