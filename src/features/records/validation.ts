import { letterCount } from '@/features/patients/validation';

export interface AnamnesisFormInput {
  queixa: string;
  historiaMedica: string;
  condicoesSistemicas: string;
  alergias: string;
  medicamentos: string;
  antecedentes: string;
  habitos: string;
}

export interface EvolutionFormInput {
  subjetivo: string;
  objetivo: string;
  plano: string;
}

export interface AnamnesisFormErrors {
  queixa?: string;
  historiaMedica?: string;
  condicoesSistemicas?: string;
  alergias?: string;
  medicamentos?: string;
  antecedentes?: string;
  habitos?: string;
}

export interface EvolutionFormErrors {
  subjetivo?: string;
  objetivo?: string;
  plano?: string;
}

const TEXT_LIMIT = 2000;

export function validateClinicalText(value: string, required: boolean): string | undefined {
  const text = value.trim();

  if (!text) {
    return required ? 'Informe um texto fictício com pelo menos 3 letras.' : undefined;
  }

  if (letterCount(text) < 3 || text.length > TEXT_LIMIT) {
    return 'Informe um texto fictício com pelo menos 3 letras.';
  }

  return undefined;
}

export function validateAnamnesisForm(input: AnamnesisFormInput): AnamnesisFormErrors {
  return {
    queixa: validateClinicalText(input.queixa, true),
    historiaMedica: validateClinicalText(input.historiaMedica, false),
    condicoesSistemicas: validateClinicalText(input.condicoesSistemicas, false),
    alergias: validateClinicalText(input.alergias, false),
    medicamentos: validateClinicalText(input.medicamentos, false),
    antecedentes: validateClinicalText(input.antecedentes, false),
    habitos: validateClinicalText(input.habitos, false),
  };
}

export function validateEvolutionForm(input: EvolutionFormInput): EvolutionFormErrors {
  return {
    subjetivo: validateClinicalText(input.subjetivo, true),
    objetivo: validateClinicalText(input.objetivo, true),
    plano: validateClinicalText(input.plano, true),
  };
}

export function hasFormError(errors: object): boolean {
  return Object.values(errors).some(Boolean);
}

export function readRouteParam(value: string | string[] | undefined): string | null {
  const text = Array.isArray(value) ? value[0] : value;
  return text && text.trim() ? text : null;
}
