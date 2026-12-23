import { letterCount } from '@/features/patients/validation';

export interface LotFormInput {
  productName: string;
  code: string;
  expiresOn: string;
  quantity: string;
}

export interface ProcedureFormInput {
  name: string;
  lotId: string;
  quantity: string;
}

export interface LotFormErrors {
  productName?: string;
  code?: string;
  expiresOn?: string;
  quantity?: string;
}

export interface ProcedureFormErrors {
  name?: string;
  quantity?: string;
}

export function validateLotForm(input: LotFormInput): LotFormErrors {
  const errors: LotFormErrors = {};
  const productName = input.productName.trim();
  const code = input.code.trim();
  const quantity = Number(input.quantity.replace(',', '.'));

  if (letterCount(productName) < 3 || productName.length > 160) {
    errors.productName = 'Informe um produto fictício com pelo menos 3 letras.';
  }

  if (code.length < 2 || code.length > 40) {
    errors.code = 'Informe o código fictício do lote.';
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.expiresOn.trim())) {
    errors.expiresOn = 'Informe a validade no formato AAAA-MM-DD.';
  }

  if (!Number.isFinite(quantity) || quantity <= 0) {
    errors.quantity = 'Informe uma quantidade maior que zero.';
  }

  return errors;
}

export function validateProcedureForm(input: ProcedureFormInput): ProcedureFormErrors {
  const errors: ProcedureFormErrors = {};
  const name = input.name.trim();

  if (letterCount(name) < 3 || name.length > 160) {
    errors.name = 'Informe um procedimento fictício com pelo menos 3 letras.';
  }

  if (input.lotId) {
    const quantity = Number(input.quantity.replace(',', '.'));
    if (!Number.isFinite(quantity) || quantity <= 0) {
      errors.quantity = 'Informe a quantidade usada do lote.';
    }
  }

  return errors;
}
