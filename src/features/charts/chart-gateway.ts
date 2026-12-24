import type { SupabaseClient } from '@supabase/supabase-js';

import { getSupabaseClient } from '@/lib/supabase/client';
import type { ToothMarkKind } from '@/features/charts/catalog';
import { isToothMarkKind } from '@/features/charts/validation';

export interface ToothMarkRecord {
  id: string;
  tooth: string;
  mark: ToothMarkKind;
  createdAt: string;
}

export interface FaceNoteRecord {
  id: string;
  region: string;
  note: string;
  createdAt: string;
}

export class ChartAccessError extends Error {
  constructor() {
    super('Não foi possível ler os esquemas visuais desta clínica.');
    this.name = 'ChartAccessError';
  }
}

export function createChartGateway(client: SupabaseClient = getSupabaseClient()) {
  return {
    async listToothMarks(clinicId: string, patientId: string): Promise<ToothMarkRecord[]> {
      const result = await client
        .from('odontograma_marcas')
        .select('id, dente, marca, criado_em')
        .eq('clinica_id', clinicId)
        .eq('paciente_id', patientId)
        .order('dente', { ascending: true });

      if (result.error) {
        throw new ChartAccessError();
      }

      return ((result.data as ToothMarkRow[] | null) ?? []).flatMap(toToothMark);
    },

    async listFaceNotes(clinicId: string, patientId: string): Promise<FaceNoteRecord[]> {
      const result = await client
        .from('mapa_facial_notas')
        .select('id, regiao, nota, criado_em')
        .eq('clinica_id', clinicId)
        .eq('paciente_id', patientId)
        .order('criado_em', { ascending: false });

      if (result.error) {
        throw new ChartAccessError();
      }

      return ((result.data as FaceNoteRow[] | null) ?? []).flatMap(toFaceNote);
    },

    async createToothMark(
      clinicId: string,
      patientId: string,
      input: { tooth: string; mark: ToothMarkKind },
    ): Promise<string> {
      const result = await client.rpc('registrar_marca_odontograma', {
        p_clinica_id: clinicId,
        p_paciente_id: patientId,
        p_dente: input.tooth,
        p_marca: input.mark,
        p_ficticio: true,
      });

      if (result.error || typeof result.data !== 'string') {
        throw new ChartAccessError();
      }

      return result.data;
    },

    async createFaceNote(
      clinicId: string,
      patientId: string,
      input: { region: string; note: string },
    ): Promise<string> {
      const result = await client.rpc('registrar_nota_mapa_facial', {
        p_clinica_id: clinicId,
        p_paciente_id: patientId,
        p_regiao: input.region,
        p_nota: input.note.trim(),
        p_ficticio: true,
      });

      if (result.error || typeof result.data !== 'string') {
        throw new ChartAccessError();
      }

      return result.data;
    },
  };
}

interface ToothMarkRow {
  id?: unknown;
  dente?: unknown;
  marca?: unknown;
  criado_em?: unknown;
}

interface FaceNoteRow {
  id?: unknown;
  regiao?: unknown;
  nota?: unknown;
  criado_em?: unknown;
}

function toToothMark(row: ToothMarkRow): ToothMarkRecord[] {
  if (
    typeof row.id !== 'string' ||
    typeof row.dente !== 'string' ||
    typeof row.marca !== 'string' ||
    !isToothMarkKind(row.marca) ||
    typeof row.criado_em !== 'string'
  ) {
    return [];
  }

  return [{ id: row.id, tooth: row.dente, mark: row.marca, createdAt: row.criado_em }];
}

function toFaceNote(row: FaceNoteRow): FaceNoteRecord[] {
  if (
    typeof row.id !== 'string' ||
    typeof row.regiao !== 'string' ||
    typeof row.nota !== 'string' ||
    typeof row.criado_em !== 'string'
  ) {
    return [];
  }

  return [{ id: row.id, region: row.regiao, note: row.nota, createdAt: row.criado_em }];
}
