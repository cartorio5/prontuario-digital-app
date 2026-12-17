import { useLocalSearchParams } from 'expo-router';

import { renderDemoScreen } from '@/components/demonstracao/render-screen';

export default function DemonstrationScreen() {
  const params = useLocalSearchParams<{ tela?: string | string[] }>();
  const tela = Array.isArray(params.tela) ? params.tela[0] : params.tela;

  return renderDemoScreen(tela ?? '');
}
