import { act, fireEvent, render } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import SignInScreen from '@/app/entrar';
import { authContentMaxWidth } from '@/components/auth/auth-screen';
import { GENERIC_CREDENTIAL_MESSAGE, validateSignInFields, type SignInResult } from '@/features/auth/access';
import { useAuth } from '@/features/auth/auth-provider';
import { visibleDestinations } from '@/features/shell/destinations';
import * as ColorScheme from '@/hooks/use-color-scheme';
import { getDeviceLayout } from '@/lib/layout';

jest.mock('@/features/auth/auth-provider', () => ({
  useAuth: jest.fn(),
}));

const signIn = jest.fn(async (_email: string, _password: string): Promise<SignInResult> => ({
  status: 'accepted',
}));

function mockSession(kind: 'signed-out' | 'authorized' = 'signed-out') {
  jest.mocked(useAuth).mockReturnValue({
    access:
      kind === 'authorized'
        ? {
            kind: 'authorized',
            clinicId: 'ff503c96-1c37-42a9-8614-9e9cdbd4ed2e',
            clinicName: 'Clinica Ensaio',
            role: 'administrador',
            displayName: 'Admin Ensaio',
            authorizedClinicCount: 1,
          }
        : { kind: 'signed-out', reason: 'absent' },
    signIn,
    signOut: jest.fn(async () => undefined),
    reload: jest.fn(async () => undefined),
  });
}

function renderSignIn() {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 640 },
        insets: { top: 24, left: 0, right: 0, bottom: 16 },
      }}>
      <SignInScreen />
    </SafeAreaProvider>,
  );
}

async function fillAndSubmit(
  view: Awaited<ReturnType<typeof renderSignIn>>,
  email = 'ana@clinica.com',
  password = 'segredo-local',
) {
  await act(async () => {
    fireEvent.changeText(view.getByLabelText('E-mail'), email);
    fireEvent.changeText(view.getByLabelText('Senha'), password);
  });
  await act(async () => {
    fireEvent.press(view.getByRole('button', { name: 'Entrar' }));
  });
}

describe('tela entrar', () => {
  beforeEach(() => {
    signIn.mockReset();
    signIn.mockImplementation(async () => ({ status: 'accepted' }));
    mockSession('signed-out');
  });

  test('mostra o formulário profissional sem navegação pública', async () => {
    const view = await renderSignIn();

    expect(view.getByText('Prontuário Digital')).toBeTruthy();
    expect(view.getByRole('header', { name: 'Entrar' })).toBeTruthy();
    expect(view.getByText('Acesso restrito à equipe da clínica.')).toBeTruthy();
    expect(view.getByLabelText('E-mail')).toBeTruthy();
    expect(view.getByLabelText('Senha')).toBeTruthy();
    expect(view.getByRole('button', { name: 'Entrar' })).toBeTruthy();
    expect(view.getByRole('link', { name: 'Recuperar senha' })).toBeTruthy();
    expect(view.getByText('O cadastro público não está disponível.')).toBeTruthy();
    expect(view.queryByText('Esqueci a senha')).toBeNull();
    expect(view.queryByText('Criar conta')).toBeNull();
    expect(view.queryByText('Cadastrar')).toBeNull();
  });

  test('valida e-mail e senha antes de aceitar o envio', async () => {
    signIn.mockImplementation(async (email: string, password: string) => {
      const fields = validateSignInFields(email, password);
      if (fields.email || fields.password) {
        return { status: 'invalid-fields', fields } satisfies SignInResult;
      }
      return { status: 'accepted' } satisfies SignInResult;
    });
    const view = await renderSignIn();

    await act(async () => {
      fireEvent.press(view.getByRole('button', { name: 'Entrar' }));
    });

    expect(view.getByText('Informe um e-mail válido.')).toBeTruthy();
    expect(view.getByText('Informe a senha.')).toBeTruthy();
    expect(signIn).toHaveBeenCalledWith('', '');
  });

  test('envia e-mail e senha pelo acesso já existente', async () => {
    const view = await renderSignIn();

    await fillAndSubmit(view);

    expect(signIn).toHaveBeenCalledWith('ana@clinica.com', 'segredo-local');
    expect(view.queryByText('Registros em preparação')).toBeNull();
  });

  test('mostra erro genérico e não repete detalhe sensível', async () => {
    signIn.mockResolvedValue({ status: 'invalid-credentials', message: 'jwt secret abc' });
    const view = await renderSignIn();

    await fillAndSubmit(view);

    expect(view.getByText(GENERIC_CREDENTIAL_MESSAGE)).toBeTruthy();
    expect(view.queryByText(/jwt secret/i)).toBeNull();
  });

  test('mostra falha de conexão sem detalhe técnico', async () => {
    signIn.mockResolvedValue({ status: 'offline' });
    const view = await renderSignIn();

    await act(async () => {
      fireEvent.press(view.getByRole('button', { name: 'Entrar' }));
    });

    expect(view.getByText('Sem conexão. Não foi possível entrar.')).toBeTruthy();
  });

  test('alterna a visibilidade da senha', async () => {
    const view = await renderSignIn();

    expect(view.getByLabelText('Senha').props.secureTextEntry).toBe(true);
    await act(async () => {
      fireEvent.press(view.getByRole('button', { name: 'Mostrar senha' }));
    });
    expect(view.getByLabelText('Senha').props.secureTextEntry).toBe(false);
    await act(async () => {
      fireEvent.press(view.getByRole('button', { name: 'Ocultar senha' }));
    });
    expect(view.getByLabelText('Senha').props.secureTextEntry).toBe(true);
  });

  test('prepara teclado, rolagem e toque em tela pequena', async () => {
    const view = await renderSignIn();
    const email = view.getByLabelText('E-mail');

    expect(email.props.inputMode).toBe('email');
    expect(email.props.keyboardType).toBe('email-address');
    expect(email.props.autoCapitalize).toBe('none');
    expect(email.props.autoComplete).toBe('email');
    expect(view.getByLabelText('Senha').props.autoComplete).toBe('current-password');
    expect(StyleSheet.flatten(email.props.style).minHeight).toBeGreaterThanOrEqual(48);

    const reveal = view.getByRole('button', { name: 'Mostrar senha' });
    expect(StyleSheet.flatten(reveal.props.style).minHeight).toBeGreaterThanOrEqual(48);
    expect(view.getByTestId('auth-scroll')).toBeTruthy();
    expect(view.getByTestId('auth-keyboard')).toBeTruthy();
    expect(getDeviceLayout(360, 640)).toBe('phone');
    expect(getDeviceLayout(932, 430)).toBe('phone');
    expect(getDeviceLayout(1024, 768)).toBe('tablet');
    expect(authContentMaxWidth('phone')).toBe(440);
    expect(authContentMaxWidth('tablet')).toBe(520);
    expect(StyleSheet.flatten(view.getByTestId('auth-panel').props.style).maxWidth).toBe(440);
  });

  test('usa o fundo claro e destaca o campo em foco', async () => {
    const view = await renderSignIn();

    expect(StyleSheet.flatten(view.getByTestId('auth-screen').props.style).backgroundColor).toBe(
      '#F7F8FA',
    );
    await act(async () => {
      fireEvent(view.getByLabelText('E-mail'), 'focus');
    });
    expect(StyleSheet.flatten(view.getByLabelText('E-mail').props.style).borderColor).toBe('#18766A');
  });

  test('usa o fundo escuro quando o aparelho está no escuro', async () => {
    const spy = jest.spyOn(ColorScheme, 'useColorScheme').mockReturnValue('dark');
    const view = await renderSignIn();

    expect(StyleSheet.flatten(view.getByTestId('auth-screen').props.style).backgroundColor).toBe(
      '#121416',
    );
    expect(StyleSheet.flatten(view.getByLabelText('E-mail').props.style).backgroundColor).toBe(
      '#1C2024',
    );
    spy.mockRestore();
  });

  test('não inicia outro acesso quando a sessão já está autorizada', async () => {
    mockSession('authorized');
    const view = await renderSignIn();

    expect(signIn).not.toHaveBeenCalled();
    expect(visibleDestinations().map((item) => item.routeName)).toEqual([
      'index',
      'pacientes',
      'registro',
      'documentos',
      'configuracoes',
    ]);
    expect(view.queryByText('Pacientes')).toBeNull();
  });

  test('impede um segundo envio enquanto o primeiro não termina', async () => {
    let resolveSignIn: (value: SignInResult) => void = () => undefined;
    signIn.mockImplementation(
      () =>
        new Promise<SignInResult>((resolve) => {
          resolveSignIn = resolve;
        }),
    );
    const view = await renderSignIn();

    await act(async () => {
      fireEvent.changeText(view.getByLabelText('E-mail'), 'ana@clinica.com');
      fireEvent.changeText(view.getByLabelText('Senha'), 'segredo-local');
      fireEvent.press(view.getByRole('button', { name: 'Entrar' }));
      fireEvent.press(view.getByRole('button', { name: 'Entrar' }));
    });

    expect(signIn).toHaveBeenCalledTimes(1);
    expect(view.getByRole('button', { name: 'Entrar' }).props.accessibilityState.disabled).toBe(true);

    await act(async () => {
      resolveSignIn({ status: 'accepted' });
    });
  });
});
