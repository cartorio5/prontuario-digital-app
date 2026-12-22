import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';

import { AppShell } from '@/components/shell/app-shell';
import { PhoneTabBar } from '@/components/shell/phone-tab-bar';
import { TabletRail } from '@/components/shell/tablet-rail';
import {
  SHELL_BACK_BEHAVIOR,
  shellEdges,
  shellTabPosition,
  visibleDestinations,
} from '@/features/shell/destinations';
import * as ColorScheme from '@/hooks/use-color-scheme';
import { getDeviceLayout } from '@/lib/layout';

const navigateToTab = jest.fn();

function tabProps(index: number): BottomTabBarProps {
  return {
    state: {
      index,
      routes: [
        { key: 'index-key', name: 'index' },
        { key: 'pacientes-key', name: 'pacientes' },
        { key: 'registro-key', name: 'registro' },
        { key: 'documentos-key', name: 'documentos' },
        { key: 'config-key', name: 'configuracoes' },
      ],
    },
    navigateToTab,
    insets: { top: 0, right: 0, bottom: 0, left: 0 },
    descriptors: {},
  } as unknown as BottomTabBarProps;
}

describe('destinos da navegação', () => {
  test('expõe os cinco destinos do aplicativo', () => {
    expect(visibleDestinations().map((item) => item.label)).toEqual([
      'Início',
      'Pacientes',
      'Registro',
      'Documentos',
      'Configurações',
    ]);
  });

  test('mantém o celular deitado na barra inferior e o tablet no menu lateral', () => {
    expect(shellTabPosition(getDeviceLayout(430, 932))).toBe('bottom');
    expect(shellTabPosition(getDeviceLayout(932, 430))).toBe('bottom');
    expect(shellTabPosition(getDeviceLayout(768, 1024))).toBe('left');
    expect(shellTabPosition(getDeviceLayout(1024, 768))).toBe('left');
    expect(shellEdges('phone')).toEqual(['top', 'left', 'right']);
    expect(shellEdges('tablet')).toEqual(['top', 'right', 'bottom']);
    expect(SHELL_BACK_BEHAVIOR).toBe('firstRoute');
  });
});

describe('barra e menu', () => {
  beforeEach(() => {
    navigateToTab.mockClear();
  });

  test('destaca o início e esconde os módulos futuros', async () => {
    await render(<PhoneTabBar {...tabProps(0)} />);

    expect(screen.getByRole('tab', { name: 'Início', selected: true })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Pacientes' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Registro' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Documentos' })).toBeTruthy();

    const bar = StyleSheet.flatten(screen.getByLabelText('Navegação principal').props.style);
    expect(bar.position).toBe('relative');
    const tab = StyleSheet.flatten(screen.getByRole('tab', { name: 'Início' }).props.style);
    expect(tab.minHeight).toBeGreaterThanOrEqual(48);
  });

  test('destaca configurações no menu lateral sem mostrar a barra inferior', async () => {
    await render(<TabletRail {...tabProps(4)} />);

    expect(screen.getByLabelText('Navegação lateral')).toBeTruthy();
    expect(screen.queryByLabelText('Navegação principal')).toBeNull();
    expect(screen.getByRole('tab', { name: 'Configurações', selected: true })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Pacientes' })).toBeTruthy();

    const rail = StyleSheet.flatten(screen.getByLabelText('Navegação lateral').props.style);
    expect(rail.position).toBe('relative');
    expect(rail.width).toBe(232);
    expect(rail.flexGrow).toBe(0);
    const tab = StyleSheet.flatten(screen.getByRole('tab', { name: 'Configurações' }).props.style);
    expect(tab.minHeight).toBeGreaterThanOrEqual(48);
  });

  test('mostra um único menu por vez', async () => {
    await render(<AppShell {...tabProps(0)} />);

    const principal = screen.queryByLabelText('Navegação principal');
    const lateral = screen.queryByLabelText('Navegação lateral');
    expect(Number(Boolean(principal)) + Number(Boolean(lateral))).toBe(1);
  });

  test('usa a superfície escura quando o aparelho está no escuro', async () => {
    const spy = jest.spyOn(ColorScheme, 'useColorScheme').mockReturnValue('dark');
    await render(<PhoneTabBar {...tabProps(0)} />);

    const bar = StyleSheet.flatten(screen.getByLabelText('Navegação principal').props.style);
    expect(bar.backgroundColor).toBe('#1C2024');
    spy.mockRestore();
  });

  test('abre configurações sem repetir o destino já ativo', async () => {
    await render(<PhoneTabBar {...tabProps(0)} />);

    fireEvent.press(screen.getByRole('tab', { name: 'Início' }));
    fireEvent.press(screen.getByRole('tab', { name: 'Configurações' }));

    expect(navigateToTab).toHaveBeenCalledTimes(1);
    expect(navigateToTab).toHaveBeenCalledWith('config-key');
  });
});
