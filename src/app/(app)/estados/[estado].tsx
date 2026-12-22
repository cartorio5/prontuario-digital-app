import { useLocalSearchParams } from 'expo-router';

import { renderDemoScreen } from '@/components/demonstracao/render-screen';

const STATE_IDS = new Set([
  'acesso',
  'carregamento',
  'vazio',
  'erro',
  'confirmacao',
  'busca',
  'formulario',
]);

export default function ClinicalStateScreen() {
  const params = useLocalSearchParams<{ estado?: string | string[] }>();
  const estado = Array.isArray(params.estado) ? params.estado[0] : params.estado;

  return renderDemoScreen(estado && STATE_IDS.has(estado) ? estado : 'mapa');
}
