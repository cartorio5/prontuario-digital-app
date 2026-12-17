import { render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

jest.mock('expo-router', () => {
  const React = require('react');
  const { Text: NativeText } = require('react-native');

  function Screen({ name }: { name: string }) {
    return React.createElement(NativeText, { testID: `declared-screen-${name}` }, name);
  }

  function Tabs({ children }: { children?: ReactNode }) {
    return React.createElement(React.Fragment, null, children);
  }

  Tabs.Screen = Screen;

  return { Tabs };
});

import AuthorizedLayout from '@/app/(app)/_layout';

describe('layout autenticado', () => {
  test('declara início e configurações para o navegador não montar vazio', async () => {
    await render(<AuthorizedLayout />);

    expect(screen.getByTestId('declared-screen-index')).toBeTruthy();
    expect(screen.getByTestId('declared-screen-pacientes')).toBeTruthy();
    expect(screen.getByTestId('declared-screen-registro')).toBeTruthy();
    expect(screen.getByTestId('declared-screen-documentos')).toBeTruthy();
    expect(screen.getByTestId('declared-screen-configuracoes')).toBeTruthy();
    expect(screen.queryByTestId('declared-screen-prontuario')).toBeNull();
  });
});
