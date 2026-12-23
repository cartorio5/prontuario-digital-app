export const GUARDIAN_LINKS = ['mãe', 'pai', 'responsável legal'] as const;

export type GuardianLink = (typeof GUARDIAN_LINKS)[number];

export interface PatientFormInput {
  patientName: string;
  guardianName: string;
  link: string;
}

export interface PatientFormErrors {
  patientName?: string;
  guardianName?: string;
  link?: string;
}

export function letterCount(value: string): number {
  return value.replace(/[^A-Za-zÀ-ÿ]/g, '').length;
}

export function validatePatientForm(input: PatientFormInput): PatientFormErrors {
  const errors: PatientFormErrors = {};
  const patientName = input.patientName.trim();
  const guardianName = input.guardianName.trim();

  if (letterCount(patientName) < 3 || patientName.length > 160) {
    errors.patientName = 'Informe um nome fictício com pelo menos 3 letras.';
  }

  if (letterCount(guardianName) < 3 || guardianName.length > 160) {
    errors.guardianName = 'Informe o nome fictício do responsável com pelo menos 3 letras.';
  }

  if (!GUARDIAN_LINKS.some((item) => item === input.link)) {
    errors.link = 'Escolha o vínculo do responsável.';
  }

  return errors;
}

export function isGuardianLink(value: string): value is GuardianLink {
  return GUARDIAN_LINKS.some((item) => item === value);
}
