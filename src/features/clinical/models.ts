/**
 * Contratos de apresentação. Nenhuma fixture entra aqui.
 * A Fase 3 preenche estes modelos com dados reais.
 */

export type AsyncStatus = 'ready' | 'loading' | 'empty' | 'error';

export type StatusTone = 'neutral' | 'success' | 'warning' | 'danger';

export interface AsyncFrame {
  status: AsyncStatus;
  emptyTitle: string;
  emptyMessage: string;
  errorTitle: string;
  errorMessage: string;
  onRetry?: () => void;
}

export interface PatientSummary {
  id: string;
  name: string;
  initials: string;
  focus: string;
  status: string;
  statusTone: StatusTone;
  nextVisit: string;
  note: string;
}

export interface TimelineEntry {
  id: string;
  when: string;
  text: string;
}

export interface DashboardViewModel extends AsyncFrame {
  greeting: string;
  summary: string;
  nextPatient?: PatientSummary;
  pendingDocument?: { title: string; detail: string };
  agenda: PatientSummary[];
  onOpenPatient?: (id: string) => void;
  onOpenDocument?: () => void;
}

export interface PatientListViewModel extends AsyncFrame {
  title: string;
  detail: string;
  searchLabel: string;
  searchHint: string;
  query: string;
  onQueryChange: (value: string) => void;
  filters: readonly string[];
  filter: string;
  onFilterChange: (value: string) => void;
  patients: PatientSummary[];
  onPatientPress: (id: string) => void;
  onCreatePatient: () => void;
  onBack?: () => void;
}

export interface PatientProfileViewModel extends AsyncFrame {
  patient?: PatientSummary;
  alerts: { label: string; detail: string }[];
  timeline: TimelineEntry[];
  sections: { id: string; label: string }[];
  onOpenSection?: (id: string) => void;
  onBack?: () => void;
}

export interface RecordSection {
  id: string;
  label: string;
  detail: string;
}

export interface ClinicalRecordViewModel extends AsyncFrame {
  patientName: string;
  complaint: string;
  alertLabel?: string;
  alertDetail?: string;
  sections: RecordSection[];
  onOpenSection?: (id: string) => void;
  onBack?: () => void;
}

export type ToothMark = 'neutral' | 'observed' | 'restored';

export interface ToothItem {
  id: string;
  arch: 'upper' | 'lower';
  mark: ToothMark;
}

export interface OdontogramViewModel extends AsyncFrame {
  teeth: ToothItem[];
  selectedId: string;
  onSelect: (id: string) => void;
  legend: { mark: ToothMark | 'selected'; label: string }[];
  note: string;
  onBack?: () => void;
}

/** Ponto esquemático de 0 a 1. Não é coordenada anatômica validada. */
export interface FaceRegion {
  id: string;
  label: string;
  x: number;
  y: number;
  note: string;
}

export interface FaceMapViewModel extends AsyncFrame {
  regions: FaceRegion[];
  selectedId: string;
  onSelect: (id: string) => void;
  disclaimer: string;
  onBack?: () => void;
}

export interface PhotoItem {
  id: string;
  label: string;
  caption: string;
}

export interface GalleryViewModel extends AsyncFrame {
  photos: PhotoItem[];
  selectedId: string;
  onSelect: (id: string) => void;
  onBack?: () => void;
}

export interface TermItem {
  id: string;
  title: string;
  stateLabel: string;
  tone: StatusTone;
  personLabel: string;
}

export interface TermsViewModel extends AsyncFrame {
  terms: TermItem[];
  onOpen: (id: string) => void;
  onBack?: () => void;
}

export interface DocumentViewModel extends AsyncFrame {
  kicker: string;
  title: string;
  paragraphs: string[];
  disclaimer: string;
  onBack?: () => void;
}

export interface SignatureViewModel extends AsyncFrame {
  title: string;
  detail: string;
  disclaimer: string;
  onBack?: () => void;
}

export const readyFrame = {
  status: 'ready' as const,
  emptyTitle: 'Nada para mostrar',
  emptyMessage: 'A lista ainda não tem registros.',
  errorTitle: 'Não foi possível mostrar esta ficha',
  errorMessage: 'A leitura falhou nesta tela.',
};
