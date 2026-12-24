import type { FaceRegion, ToothItem, ToothMark } from '@/features/clinical/models';

export const UPPER_TEETH_IDS = [
  '18', '17', '16', '15', '14', '13', '12', '11',
  '21', '22', '23', '24', '25', '26', '27', '28',
] as const;

export const LOWER_TEETH_IDS = [
  '48', '47', '46', '45', '44', '43', '42', '41',
  '31', '32', '33', '34', '35', '36', '37', '38',
] as const;

export const TOOTH_IDS: readonly string[] = [...UPPER_TEETH_IDS, ...LOWER_TEETH_IDS];

export type ToothMarkKind = 'observado' | 'restaurado';

export const TOOTH_MARK_OPTIONS: { id: ToothMarkKind; label: string }[] = [
  { id: 'observado', label: 'Observado' },
  { id: 'restaurado', label: 'Restaurado' },
];

const FACE_LAYOUT: { id: string; label: string; x: number; y: number }[] = [
  { id: 'Testa', label: 'Testa', x: 0.5, y: 0.12 },
  { id: 'Glabela', label: 'Glabela', x: 0.5, y: 0.22 },
  { id: 'Região periorbital', label: 'Região periorbital', x: 0.32, y: 0.32 },
  { id: 'Malar', label: 'Malar', x: 0.28, y: 0.48 },
  { id: 'Sulco nasogeniano', label: 'Sulco nasogeniano', x: 0.42, y: 0.58 },
  { id: 'Lábios', label: 'Lábios', x: 0.5, y: 0.66 },
  { id: 'Mento', label: 'Mento', x: 0.5, y: 0.78 },
  { id: 'Mandíbula', label: 'Mandíbula', x: 0.7, y: 0.8 },
];

export const FACE_REGION_IDS: readonly string[] = FACE_LAYOUT.map((region) => region.id);

export const FACE_REGION_NOTE =
  'Região nomeada para orientação visual. Sem dose, produto ou ponto de aplicação.';

export const FACE_DISCLAIMER_TEXT =
  'Esquema de regiões. A representação anatômica definitiva depende de validação clínica antes de qualquer uso. Não indica dose, produto ou aplicação.';

export const ODONTOGRAM_NOTE =
  'A cor distingue o estado registrado. Ela não diagnostica e não grava procedimento.';

export function buildTeeth(marks: Map<string, ToothMarkKind>): ToothItem[] {
  const toItem = (id: string, arch: 'upper' | 'lower'): ToothItem => {
    const saved = marks.get(id);
    const mark: ToothMark = saved === 'observado' ? 'observed' : saved === 'restaurado' ? 'restored' : 'neutral';
    return { id, arch, mark };
  };

  return [
    ...UPPER_TEETH_IDS.map((id) => toItem(id, 'upper')),
    ...LOWER_TEETH_IDS.map((id) => toItem(id, 'lower')),
  ];
}

export function buildFaceRegions(): FaceRegion[] {
  return FACE_LAYOUT.map((region) => ({
    id: region.id,
    label: region.label,
    x: region.x,
    y: region.y,
    note: FACE_REGION_NOTE,
  }));
}

export function odontogramLegend(): { mark: ToothMark | 'selected'; label: string }[] {
  return [
    { mark: 'neutral', label: 'Sem marca' },
    { mark: 'observed', label: 'Observado' },
    { mark: 'restored', label: 'Restaurado' },
    { mark: 'selected', label: 'Selecionado' },
  ];
}
