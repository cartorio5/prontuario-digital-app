import type { ReactNode } from 'react';

import { DemoHero, DemoMark, DemoScroll } from '@/components/demonstracao/demo-parts';
import {
  DemoDashboard,
  DemoIndex,
  DemoPatientForm,
  DemoPatientProfile,
  DemoPatients,
  DemoProfessionalProfile,
  DemoSettingsPreview,
} from '@/components/demonstracao/telas-consultorio';
import {
  DemoAudit,
  DemoBeforeAfter,
  DemoConsent,
  DemoGallery,
  DemoPdf,
  DemoRemoteSignature,
  DemoSignature,
  DemoTermEditor,
  DemoTerms,
} from '@/components/demonstracao/telas-documentos';
import {
  DemoAccessPreview,
  DemoConfirmation,
  DemoEmpty,
  DemoError,
  DemoForm,
  DemoLoading,
  DemoSearch,
} from '@/components/demonstracao/telas-estados';
import {
  DemoAnamnesis,
  DemoEvolution,
  DemoFaceMap,
  DemoHistory,
  DemoMaterials,
  DemoOdontogram,
  DemoProcedures,
  DemoRecord,
} from '@/components/demonstracao/telas-prontuario';
import { ThemedText } from '@/components/themed-text';
import { isDemoScreenId, type DemoScreenId } from '@/features/demonstracao/catalog';

const SCREENS: Record<DemoScreenId, () => ReactNode> = {
  inicio: DemoDashboard,
  pacientes: DemoPatients,
  'paciente-novo': DemoPatientForm,
  paciente: DemoPatientProfile,
  configuracoes: DemoSettingsPreview,
  perfil: DemoProfessionalProfile,
  prontuario: DemoRecord,
  anamnese: DemoAnamnesis,
  historico: DemoHistory,
  evolucao: DemoEvolution,
  procedimentos: DemoProcedures,
  materiais: DemoMaterials,
  odontograma: DemoOdontogram,
  'mapa-facial': DemoFaceMap,
  galeria: DemoGallery,
  'antes-depois': DemoBeforeAfter,
  termos: DemoTerms,
  'termo-editor': DemoTermEditor,
  consentimento: DemoConsent,
  assinatura: DemoSignature,
  'assinatura-remota': DemoRemoteSignature,
  pdf: DemoPdf,
  auditoria: DemoAudit,
  acesso: DemoAccessPreview,
  carregamento: DemoLoading,
  vazio: DemoEmpty,
  erro: DemoError,
  confirmacao: DemoConfirmation,
  busca: DemoSearch,
  formulario: DemoForm,
};

export function renderDemoScreen(id: string): ReactNode {
  if (id === 'mapa') {
    return <DemoIndex />;
  }

  if (!isDemoScreenId(id) || id === 'inicio') {
    return (
      <DemoScroll>
        <DemoMark />
        <DemoHero kicker="Mapa" title="Módulo não encontrado" detail="Volte ao índice e escolha uma tela da demonstração." />
        <ThemedText themeColor="textSecondary">O identificador {id || 'vazio'} não faz parte desta prévia.</ThemedText>
        <DemoIndex />
      </DemoScroll>
    );
  }

  const Screen = SCREENS[id];
  return <Screen />;
}
