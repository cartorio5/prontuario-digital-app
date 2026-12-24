import { letterCount } from '@/features/patients/validation';
import { FACE_REGION_IDS, TOOTH_IDS, type ToothMarkKind } from '@/features/charts/catalog';

export interface ToothMarkFormErrors {
  tooth?: string;
  mark?: string;
}

export interface FaceNoteFormErrors {
  region?: string;
  note?: string;
}

export function validateToothMarkForm(input: { tooth: string; mark: string }): ToothMarkFormErrors {
  const errors: ToothMarkFormErrors = {};

  if (!TOOTH_IDS.includes(input.tooth)) {
    errors.tooth = 'Toque em um dente da arcada.';
  }

  if (input.mark !== 'observado' && input.mark !== 'restaurado') {
    errors.mark = 'Escolha Observado ou Restaurado.';
  }

  return errors;
}

export function validateFaceNoteForm(input: { region: string; note: string }): FaceNoteFormErrors {
  const errors: FaceNoteFormErrors = {};
  const note = input.note.trim();

  if (!FACE_REGION_IDS.includes(input.region)) {
    errors.region = 'Toque em uma região do esquema.';
  }

  if (letterCount(note) < 3 || note.length > 500) {
    errors.note = 'Informe uma nota fictícia com pelo menos 3 letras.';
  }

  return errors;
}

export function isToothMarkKind(value: string): value is ToothMarkKind {
  return value === 'observado' || value === 'restaurado';
}
