import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/ui/app-header';
import { EmptyState } from '@/components/ui/empty-state';
import { Screen } from '@/components/ui/screen';
import { Colors, Radius, type ThemeColor } from '@/constants/theme';
import { getDeviceLayout, getHomeLayout } from '@/lib/layout';

function contrast(foreground: string, background: string): number {
  const luminance = (hex: string) => {
    const value = Number.parseInt(hex.slice(1), 16);
    const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((channel) => {
      const ratio = channel / 255;
      return ratio <= 0.04045 ? ratio / 12.92 : ((ratio + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };
  const lighter = Math.max(luminance(foreground), luminance(background));
  const darker = Math.min(luminance(foreground), luminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

describe('tokens do design system', () => {
  const pairs: [ThemeColor, ThemeColor][] = [
    ['text', 'background'],
    ['textSecondary', 'background'],
    ['textSecondary', 'backgroundElement'],
    ['onAccent', 'accent'],
    ['danger', 'background'],
    ['success', 'background'],
    ['success', 'successSurface'],
    ['onSuccess', 'success'],
    ['warning', 'background'],
    ['warning', 'warningSurface'],
    ['onWarning', 'warning'],
  ];

  test('mantém o mesmo conjunto de cores no claro e no escuro', () => {
    expect(Object.keys(Colors.light).sort()).toEqual(Object.keys(Colors.dark).sort());
    expect(Radius.control).toBe(12);
    expect(Radius.card).toBe(16);
    expect(Radius.modal).toBe(22);
    expect(Radius.indicator).toBe(8);
  });

  test.each(['light', 'dark'] as const)('contrasta texto e ação no modo %s', (scheme) => {
    for (const [foreground, background] of pairs) {
      expect(contrast(Colors[scheme][foreground], Colors[scheme][background])).toBeGreaterThanOrEqual(
        4.5,
      );
    }
  });
});

describe('layout por lado menor', () => {
  test('mantém o celular deitado como celular', () => {
    expect(getDeviceLayout(430, 932)).toBe('phone');
    expect(getDeviceLayout(932, 430)).toBe('phone');
    expect(getHomeLayout(932)).toBe('tablet');
    expect(getDeviceLayout(768, 1024)).toBe('tablet');
    expect(getDeviceLayout(767, 1200)).toBe('phone');
  });
});

describe('componentes de base', () => {
  test('mostra a identificação recebida no cabeçalho', async () => {
    await render(<AppHeader name="Admin Ensaio" clinicName="Clinica Ensaio" role="Administrador" />);

    expect(screen.getByRole('header', { name: 'Admin Ensaio' })).toBeTruthy();
    expect(screen.getByText('Clinica Ensaio · Administrador')).toBeTruthy();
  });

  test('mostra o estado vazio somente com o conteúdo informado', async () => {
    const onAction = jest.fn();
    await render(
      <EmptyState
        title="Nada por aqui"
        message="Esta área ainda não tem conteúdo."
        actionLabel="Atualizar"
        onAction={onAction}
      />,
    );

    fireEvent.press(screen.getByRole('button', { name: 'Atualizar' }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Pacientes')).toBeNull();
  });

  test('envolve o conteúdo na área segura', async () => {
    await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 360, height: 780 },
          insets: { top: 24, left: 0, right: 0, bottom: 16 },
        }}>
        <Screen>
          <Text>Conteúdo da tela</Text>
        </Screen>
      </SafeAreaProvider>,
    );

    expect(screen.getByText('Conteúdo da tela')).toBeTruthy();
  });

  test('mantém o preenchimento automático alinhado ao tema claro e escuro', () => {
    const readFileSync = require('node:fs').readFileSync as (file: string, encoding: 'utf8') => string;
    const join = require('node:path').join as (...parts: string[]) => string;
    const css = readFileSync(join(process.cwd(), 'src/global.css'), 'utf8');

    expect(css).toContain('input:-webkit-autofill');
    expect(css).toContain('--field-fill: #ffffff');
    expect(css).toContain('--field-fill: #1c2024');
    expect(css).toContain('-webkit-text-fill-color: var(--field-ink)');
    expect(css).toContain("html[data-scheme='dark']");
    expect(css).toContain('pd-autofill-start');
  });
});
