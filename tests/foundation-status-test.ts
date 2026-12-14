import { loadFoundationStatus } from '@/features/foundation/load-foundation-status';
import {
  buildFoundationSnapshot,
  formatPlatformLabel,
  selectFoundationItems,
} from '@/features/foundation/foundation-status';
import { getHomeContentMaxWidth, getHomeLayout } from '@/lib/layout';

describe('layout da fundação', () => {
  test('trata largura de celular e o limite de tablet', () => {
    expect(getHomeLayout(767)).toBe('phone');
    expect(getHomeLayout(768)).toBe('tablet');
    expect(getHomeContentMaxWidth('phone')).toBe(640);
    expect(getHomeContentMaxWidth('tablet')).toBe(1040);
  });
});

describe('estado da fundação', () => {
  const snapshot = buildFoundationSnapshot({
    appVersion: '0.1.0',
    platform: 'ios',
  });

  test('descreve o produto local sem conexão clínica', () => {
    expect(snapshot.productName).toBe('Prontuário Digital');
    expect(snapshot.notice).toContain('não grava paciente');
    expect(formatPlatformLabel(snapshot.environment.platform)).toBe('iOS');
  });

  test('separa o que já existe do que continua planejado', () => {
    expect(selectFoundationItems(snapshot, 'implementado').length).toBeGreaterThan(0);
    expect(selectFoundationItems(snapshot, 'planejado').map((item) => item.id)).toEqual(
      expect.arrayContaining(['supabase', 'consent-signature', 'offline-sync']),
    );
  });

  test('recusa ambiente local vazio', () => {
    expect(() => buildFoundationSnapshot({ appVersion: ' ', platform: 'android' })).toThrow(
      'versão do aplicativo',
    );
  });

  test('propaga falha do leitor de ambiente', async () => {
    await expect(
      loadFoundationStatus(async () => {
        throw new Error('leitura indisponível');
      }),
    ).rejects.toThrow('leitura indisponível');
  });

  test('aceita um leitor local injetado', async () => {
    const loaded = await loadFoundationStatus(async () => ({
      appVersion: '0.1.0',
      platform: 'android',
    }));

    expect(loaded.environment).toEqual({
      appVersion: '0.1.0',
      platform: 'android',
    });
  });
});
