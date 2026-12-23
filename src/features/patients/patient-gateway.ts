import type { SupabaseClient } from '@supabase/supabase-js';

import { getSupabaseClient } from '@/lib/supabase/client';
import type { GuardianLink } from '@/features/patients/validation';

export interface PatientListItem {
  id: string;
  name: string;
  createdAt: string;
}

export interface PatientRecord {
  id: string;
  name: string;
  createdAt: string;
  guardianName: string;
  guardianLink: string;
}

interface PatientRow {
  id?: unknown;
  nome?: unknown;
  criado_em?: unknown;
}

interface GuardianRow {
  nome?: unknown;
  vinculo?: unknown;
}

export class PatientAccessError extends Error {
  constructor() {
    super('Não foi possível ler os pacientes desta clínica.');
    this.name = 'PatientAccessError';
  }
}

export function createPatientGateway(client: SupabaseClient = getSupabaseClient()) {
  return {
    async list(clinicId: string): Promise<PatientListItem[]> {
      const result = await client
        .from('pacientes')
        .select('id, nome, criado_em')
        .eq('clinica_id', clinicId)
        .order('nome', { ascending: true });

      if (result.error) {
        throw new PatientAccessError();
      }

      return (result.data as PatientRow[] | null)?.flatMap(toListItem) ?? [];
    },

    async read(clinicId: string, patientId: string): Promise<PatientRecord | null> {
      const patientResult = await client
        .from('pacientes')
        .select('id, nome, criado_em')
        .eq('clinica_id', clinicId)
        .eq('id', patientId)
        .maybeSingle();

      if (patientResult.error) {
        throw new PatientAccessError();
      }

      const patient = toListItem(patientResult.data as PatientRow | null)[0];
      if (!patient) {
        return null;
      }

      const guardianResult = await client
        .from('responsaveis_legais')
        .select('nome, vinculo')
        .eq('clinica_id', clinicId)
        .eq('paciente_id', patientId)
        .maybeSingle();

      if (guardianResult.error) {
        throw new PatientAccessError();
      }

      const guardian = guardianResult.data as GuardianRow | null;
      if (!guardian || typeof guardian.nome !== 'string' || typeof guardian.vinculo !== 'string') {
        return null;
      }

      return {
        ...patient,
        guardianName: guardian.nome,
        guardianLink: guardian.vinculo,
      };
    },

    async create(input: {
      clinicId: string;
      patientName: string;
      guardianName: string;
      link: GuardianLink;
    }): Promise<string> {
      const result = await client.rpc('cadastrar_paciente', {
        p_clinica_id: input.clinicId,
        p_nome: input.patientName.trim(),
        p_responsavel_nome: input.guardianName.trim(),
        p_vinculo: input.link,
        p_ficticio: true,
      });

      if (result.error || typeof result.data !== 'string') {
        throw new PatientAccessError();
      }

      return result.data;
    },
  };
}

function toListItem(row: PatientRow | null): PatientListItem[] {
  if (!row || typeof row.id !== 'string' || typeof row.nome !== 'string' || typeof row.criado_em !== 'string') {
    return [];
  }

  return [{ id: row.id, name: row.nome, createdAt: row.criado_em }];
}
