import { fireEvent, render, screen } from '@testing-library/react-native';

import { FoundationHome } from '@/components/home/foundation-home';
import { buildFoundationSnapshot } from '@/features/foundation/foundation-status';

const snapshot = buildFoundationSnapshot({
  appVersion: '0.1.0',
  platform: 'web',
});

describe('FoundationHome', () => {
  test('mostra o carregamento sem apresentar prontuário', async () => {
    await render(<FoundationHome width={390} state={{ status: 'loading' }} onRetry={jest.fn()} />);

    expect(screen.getByRole('header', { name: 'Prontuário Digital' })).toBeTruthy();
    expect(screen.getByLabelText('Preparando o ambiente local')).toBeTruthy();
    expect(screen.queryByText('Implementado neste bloco')).toBeNull();
  });

  test('mostra o erro e permite tentar de novo', async () => {
    const onRetry = jest.fn();
    await render(
      <FoundationHome
        width={834}
        state={{ status: 'error', message: 'Não foi possível preparar o ambiente local.' }}
        onRetry={onRetry}
      />,
    );

    fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('mostra a fundação pronta em largura de tablet', async () => {
    await render(
      <FoundationHome width={1024} state={{ status: 'ready', snapshot }} onRetry={jest.fn()} />,
    );

    expect(screen.getByText('Versão 0.1.0 · Plataforma Web')).toBeTruthy();
    expect(screen.getByText('Ainda planejado')).toBeTruthy();
    expect(screen.getByText(/não está ligada a um servidor/)).toBeTruthy();
  });
});
