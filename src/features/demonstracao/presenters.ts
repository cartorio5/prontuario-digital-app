/**
 * Adaptador da demonstração. Só este arquivo, entre os modelos clínicos,
 * conhece as fixtures.
 */

import {
  readyFrame,
  type DashboardViewModel,
  type FaceRegion,
  type GalleryViewModel,
  type PatientListViewModel,
  type PatientProfileViewModel,
  type PatientSummary,
  type ClinicalRecordViewModel,
  type DocumentViewModel,
  type OdontogramViewModel,
  type TermsViewModel,
  type ToothItem,
  type ToothMark,
} from '@/features/clinical/models';
import { DEMO_MATERIALS, DEMO_PEOPLE, DEMO_TERM, FACE_ZONES, LOWER_TEETH, UPPER_TEETH } from '@/features/demonstracao/fixtures';

const TONE = {
  Retorno: 'success',
  Avaliação: 'warning',
  Novo: 'neutral',
} as const;

function toPatient(person: (typeof DEMO_PEOPLE)[number]): PatientSummary {
  return {
    id: person.id,
    name: person.name,
    initials: person.initials,
    focus: person.focus,
    status: person.status,
    statusTone: TONE[person.status],
    nextVisit: person.nextVisit,
    note: person.note,
  };
}

export function demoPatients(): PatientSummary[] {
  return DEMO_PEOPLE.map(toPatient);
}

export function demoDashboard(): Pick<DashboardViewModel, 'greeting' | 'summary' | 'nextPatient' | 'pendingDocument' | 'agenda'> & typeof readyFrame {
  const people = demoPatients();
  return {
    ...readyFrame,
    greeting: 'Bom dia. O consultório exemplo está em ordem.',
    summary: 'Três fichas fictícias e um termo em leitura. Nenhum horário operacional foi criado.',
    nextPatient: people[0],
    pendingDocument: {
      title: 'Termo em leitura',
      detail: 'O consentimento fictício ainda não foi marcado nesta prévia.',
    },
    agenda: people,
  };
}

export function demoPatientListBase(): Pick<PatientListViewModel, 'title' | 'detail' | 'searchLabel' | 'searchHint' | 'filters' | 'patients'> & typeof readyFrame {
  return {
    ...readyFrame,
    title: 'Lista do consultório exemplo',
    detail: 'A busca e os filtros acontecem só nesta tela.',
    searchLabel: 'Buscar pessoa fictícia',
    searchHint: 'Nenhum índice clínico é consultado.',
    filters: ['Todos', 'Harmonização', 'Odontologia', 'Avaliação'],
    patients: demoPatients(),
  };
}

export function demoProfile(): Pick<PatientProfileViewModel, 'patient' | 'alerts' | 'timeline' | 'sections'> & typeof readyFrame {
  return {
    ...readyFrame,
    patient: demoPatients()[0],
    alerts: [{ label: 'Alerta fictício', detail: 'Produto exemplo. Não é uma alergia real.' }],
    timeline: [
      { id: '1', when: '18/11/2026', text: 'Consulta visual de avaliação da face.' },
      { id: '2', when: '02/12/2026', text: 'Leitura do termo fictício de consentimento.' },
      { id: '3', when: '17/12/2026', text: 'Retorno preparado somente para esta demonstração.' },
    ],
    sections: [
      { id: 'anamnese', label: 'Anamnese' },
      { id: 'odontograma', label: 'Odontograma' },
      { id: 'mapa-facial', label: 'Mapa facial' },
      { id: 'galeria', label: 'Galeria' },
    ],
  };
}

export function demoRecord(): Pick<ClinicalRecordViewModel, 'patientName' | 'complaint' | 'alertLabel' | 'alertDetail' | 'sections'> & typeof readyFrame {
  return {
    ...readyFrame,
    patientName: 'Pessoa Exemplo',
    complaint: 'Harmonizar a região malar e revisar a arcada superior, nesta prévia.',
    alertLabel: 'Alerta fictício',
    alertDetail: 'Produto exemplo. Marcado só para mostrar o destaque clínico.',
    sections: [
      { id: 'anamnese', label: 'Anamnese', detail: 'Formulário de exemplo' },
      { id: 'historico', label: 'Histórico', detail: 'Linha do tempo' },
      { id: 'evolucao', label: 'Evolução', detail: 'Nota local' },
      { id: 'procedimentos', label: 'Procedimentos', detail: 'Tabela visual' },
      { id: 'materiais', label: 'Materiais', detail: 'Lotes de exemplo' },
      { id: 'odontograma', label: 'Odontograma', detail: 'Arcada' },
      { id: 'mapa-facial', label: 'Mapa facial', detail: 'Esquema de regiões' },
    ],
  };
}

const MARKS: Record<string, ToothMark> = { '16': 'observed', '26': 'restored', '36': 'restored', '46': 'observed' };

export function demoTeeth(): ToothItem[] {
  return [
    ...UPPER_TEETH.map((id) => ({ id, arch: 'upper' as const, mark: MARKS[id] ?? 'neutral' })),
    ...LOWER_TEETH.map((id) => ({ id, arch: 'lower' as const, mark: MARKS[id] ?? 'neutral' })),
  ];
}

export function demoOdontogramLegend(): OdontogramViewModel['legend'] {
  return [
    { mark: 'neutral', label: 'Sem marca' },
    { mark: 'observed', label: 'Observado' },
    { mark: 'restored', label: 'Restaurado na prévia' },
    { mark: 'selected', label: 'Selecionado' },
  ];
}

const FACE_LAYOUT: Record<(typeof FACE_ZONES)[number], { x: number; y: number }> = {
  Testa: { x: 0.5, y: 0.12 },
  Glabela: { x: 0.5, y: 0.22 },
  'Região periorbital': { x: 0.32, y: 0.32 },
  Malar: { x: 0.28, y: 0.48 },
  'Sulco nasogeniano': { x: 0.42, y: 0.58 },
  Lábios: { x: 0.5, y: 0.66 },
  Mento: { x: 0.5, y: 0.78 },
  Mandíbula: { x: 0.7, y: 0.8 },
};

export function demoFaceRegions(): FaceRegion[] {
  return FACE_ZONES.map((zone) => ({
    id: zone,
    label: zone,
    x: FACE_LAYOUT[zone].x,
    y: FACE_LAYOUT[zone].y,
    note: 'Região nomeada para orientação visual. Sem dose, produto ou ponto de aplicação.',
  }));
}

export const FACE_DISCLAIMER =
  'Esquema de regiões. A representação anatômica definitiva depende de validação clínica antes de qualquer uso. Não indica dose, produto ou aplicação.';

export function demoPhotos(): GalleryViewModel['photos'] {
  return [
    { id: 'frente', label: 'Frente', caption: 'Enquadramento facial de exemplo' },
    { id: 'perfil', label: 'Perfil', caption: 'Contorno ilustrativo' },
    { id: 'sorriso', label: 'Sorriso', caption: 'Arcada em repouso visual' },
    { id: 'malar', label: 'Malar', caption: 'Região destacada no mapa' },
    { id: 'detalhe', label: 'Detalhe', caption: 'Textura não fotográfica' },
    { id: 'retorno', label: 'Retorno', caption: 'Comparação ainda sem imagem' },
  ];
}

export function demoTerms(): TermsViewModel['terms'] {
  return [
    { id: 'consentimento', title: 'Consentimento de harmonização', stateLabel: 'AGUARDANDO ASSINATURA', tone: 'warning', personLabel: 'Pessoa Exemplo · demonstração' },
    { id: 'termo-editor', title: 'Orientação pós-visual', stateLabel: 'RASCUNHO', tone: 'neutral', personLabel: 'Pessoa Exemplo · demonstração' },
    { id: 'pdf', title: 'Ciência de imagem ilustrativa', stateLabel: 'ASSINADO', tone: 'success', personLabel: 'Pessoa Exemplo · demonstração' },
  ];
}

export function demoDocument(): Pick<DocumentViewModel, 'kicker' | 'title' | 'paragraphs' | 'disclaimer'> & typeof readyFrame {
  return {
    ...readyFrame,
    kicker: 'Documento',
    title: 'Página 1 de 1',
    paragraphs: DEMO_TERM.split('\n\n'),
    disclaimer: 'Isto é uma página desenhada no aplicativo, não um arquivo PDF aberto. Sem validade jurídica.',
  };
}

export function demoMaterials() {
  return DEMO_MATERIALS.map((item) => ({ ...item }));
}
