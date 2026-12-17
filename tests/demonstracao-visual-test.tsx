import { render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DemoPatients } from '@/components/demonstracao/telas-consultorio';
import { isVisualDemonstrationEnabled } from '@/features/demonstracao/access';
import { DEMO_DESTINATIONS } from '@/features/demonstracao/catalog';
import { visibleDestinations } from '@/features/shell/destinations';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn(), canGoBack: jest.fn(() => false), replace: jest.fn() },
  usePathname: () => '/demonstracao',
}));

async function renderPatients() {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}>
      <DemoPatients />
    </SafeAreaProvider>,
  );
}

describe('demonstração visual', () => {
  test('reúne as trinta telas fora da navegação real', () => {
    expect(DEMO_DESTINATIONS).toHaveLength(30);
    expect(DEMO_DESTINATIONS.map((item) => item.id)).toEqual(
      expect.arrayContaining([
        'inicio',
        'pacientes',
        'paciente-novo',
        'paciente',
        'configuracoes',
        'perfil',
        'prontuario',
        'anamnese',
        'historico',
        'evolucao',
        'procedimentos',
        'materiais',
        'odontograma',
        'mapa-facial',
        'galeria',
        'antes-depois',
        'termos',
        'termo-editor',
        'consentimento',
        'assinatura',
        'assinatura-remota',
        'pdf',
        'auditoria',
        'acesso',
        'carregamento',
        'vazio',
        'erro',
        'confirmacao',
        'busca',
        'formulario',
      ]),
    );
    expect(visibleDestinations().map((item) => item.routeName)).toEqual([
      'index',
      'pacientes',
      'registro',
      'documentos',
      'configuracoes',
    ]);
  });

  test('fica fechada no export de produção e aberta no preview autorizado', () => {
    expect(isVisualDemonstrationEnabled(false, undefined)).toBe(false);
    expect(isVisualDemonstrationEnabled(false, '1')).toBe(true);
    expect(isVisualDemonstrationEnabled(true, undefined)).toBe(true);
  });

  test('mostra pessoas fictícias identificadas como demonstração', async () => {
    const view = await renderPatients();

    expect(view.getByText(/Demonstração visual/)).toBeTruthy();
    expect(view.getByText('Pessoa Exemplo')).toBeTruthy();
    expect(view.getByText('Pessoa Modelo')).toBeTruthy();
    expect(view.getByPlaceholderText(/Nenhum índice clínico/i)).toBeTruthy();
  });
});
