import type { SupabaseClient } from '@supabase/supabase-js';

import { getSupabaseClient } from '@/lib/supabase/client';
import type { AnamnesisFormInput, EvolutionFormInput } from '@/features/records/validation';

export interface AnamnesisRecord {
  id: string;
  queixa: string;
  historiaMedica: string;
  condicoesSistemicas: string;
  alergias: string;
  medicamentos: string;
  antecedentes: string;
  habitos: string;
  createdAt: string;
}

export interface EvolutionRecord {
  id: string;
  subjetivo: string;
  objetivo: string;
  plano: string;
  createdAt: string;
}

export interface AddendumRecord {
  id: string;
  targetKind: 'anamnese' | 'evolucao';
  targetId: string;
  text: string;
  createdAt: string;
}

export interface HistoryEntry {
  id: string;
  when: string;
  text: string;
}

export class RecordAccessError extends Error {
  constructor() {
    super('Não foi possível ler o prontuário desta clínica.');
    this.name = 'RecordAccessError';
  }
}

export function createRecordGateway(client: SupabaseClient = getSupabaseClient()) {
  return {
    async readAnamnesis(clinicId: string, patientId: string): Promise<AnamnesisRecord | null> {
      const result = await client
        .from('anamneses')
        .select(
          'id, queixa, historia_medica, condicoes_sistemicas, alergias, medicamentos, antecedentes, habitos, criado_em',
        )
        .eq('clinica_id', clinicId)
        .eq('paciente_id', patientId)
        .maybeSingle();

      if (result.error) {
        throw new RecordAccessError();
      }

      return toAnamnesis(result.data);
    },

    async listEvolutions(clinicId: string, patientId: string): Promise<EvolutionRecord[]> {
      const result = await client
        .from('evolucoes')
        .select('id, subjetivo, objetivo, plano, criado_em')
        .eq('clinica_id', clinicId)
        .eq('paciente_id', patientId)
        .order('criado_em', { ascending: false });

      if (result.error) {
        throw new RecordAccessError();
      }

      return ((result.data as EvolutionRow[] | null) ?? []).flatMap(toEvolution);
    },

    async listAddenda(clinicId: string, patientId: string): Promise<AddendumRecord[]> {
      const result = await client
        .from('adendos')
        .select('id, alvo_tipo, alvo_id, texto, criado_em')
        .eq('clinica_id', clinicId)
        .eq('paciente_id', patientId)
        .order('criado_em', { ascending: false });

      if (result.error) {
        throw new RecordAccessError();
      }

      return ((result.data as AddendumRow[] | null) ?? []).flatMap(toAddendum);
    },

    async saveAnamnesis(clinicId: string, patientId: string, input: AnamnesisFormInput): Promise<string> {
      const result = await client.rpc('salvar_anamnese', {
        p_clinica_id: clinicId,
        p_paciente_id: patientId,
        p_queixa: input.queixa.trim(),
        p_historia_medica: input.historiaMedica.trim(),
        p_condicoes_sistemicas: input.condicoesSistemicas.trim(),
        p_alergias: input.alergias.trim(),
        p_medicamentos: input.medicamentos.trim(),
        p_antecedentes: input.antecedentes.trim(),
        p_habitos: input.habitos.trim(),
        p_ficticio: true,
      });

      if (result.error || typeof result.data !== 'string') {
        throw new RecordAccessError();
      }

      return result.data;
    },

    async saveEvolution(clinicId: string, patientId: string, input: EvolutionFormInput): Promise<string> {
      const result = await client.rpc('registrar_evolucao', {
        p_clinica_id: clinicId,
        p_paciente_id: patientId,
        p_subjetivo: input.subjetivo.trim(),
        p_objetivo: input.objetivo.trim(),
        p_plano: input.plano.trim(),
        p_ficticio: true,
      });

      if (result.error || typeof result.data !== 'string') {
        throw new RecordAccessError();
      }

      return result.data;
    },

    async saveAddendum(
      clinicId: string,
      patientId: string,
      targetKind: 'anamnese' | 'evolucao',
      targetId: string,
      text: string,
    ): Promise<string> {
      const result = await client.rpc('registrar_adendo', {
        p_clinica_id: clinicId,
        p_paciente_id: patientId,
        p_alvo_tipo: targetKind,
        p_alvo_id: targetId,
        p_texto: text.trim(),
        p_ficticio: true,
      });

      if (result.error || typeof result.data !== 'string') {
        throw new RecordAccessError();
      }

      return result.data;
    },
  };
}

interface AnamnesisRow {
  id?: unknown;
  queixa?: unknown;
  historia_medica?: unknown;
  condicoes_sistemicas?: unknown;
  alergias?: unknown;
  medicamentos?: unknown;
  antecedentes?: unknown;
  habitos?: unknown;
  criado_em?: unknown;
}

interface EvolutionRow {
  id?: unknown;
  subjetivo?: unknown;
  objetivo?: unknown;
  plano?: unknown;
  criado_em?: unknown;
}

interface AddendumRow {
  id?: unknown;
  alvo_tipo?: unknown;
  alvo_id?: unknown;
  texto?: unknown;
  criado_em?: unknown;
}

function toAnamnesis(row: AnamnesisRow | null): AnamnesisRecord | null {
  if (
    !row ||
    typeof row.id !== 'string' ||
    typeof row.queixa !== 'string' ||
    typeof row.historia_medica !== 'string' ||
    typeof row.condicoes_sistemicas !== 'string' ||
    typeof row.alergias !== 'string' ||
    typeof row.medicamentos !== 'string' ||
    typeof row.antecedentes !== 'string' ||
    typeof row.habitos !== 'string' ||
    typeof row.criado_em !== 'string'
  ) {
    return null;
  }

  return {
    id: row.id,
    queixa: row.queixa,
    historiaMedica: row.historia_medica,
    condicoesSistemicas: row.condicoes_sistemicas,
    alergias: row.alergias,
    medicamentos: row.medicamentos,
    antecedentes: row.antecedentes,
    habitos: row.habitos,
    createdAt: row.criado_em,
  };
}

function toEvolution(row: EvolutionRow): EvolutionRecord[] {
  if (
    typeof row.id !== 'string' ||
    typeof row.subjetivo !== 'string' ||
    typeof row.objetivo !== 'string' ||
    typeof row.plano !== 'string' ||
    typeof row.criado_em !== 'string'
  ) {
    return [];
  }

  return [
    {
      id: row.id,
      subjetivo: row.subjetivo,
      objetivo: row.objetivo,
      plano: row.plano,
      createdAt: row.criado_em,
    },
  ];
}

function toAddendum(row: AddendumRow): AddendumRecord[] {
  if (
    typeof row.id !== 'string' ||
    (row.alvo_tipo !== 'anamnese' && row.alvo_tipo !== 'evolucao') ||
    typeof row.alvo_id !== 'string' ||
    typeof row.texto !== 'string' ||
    typeof row.criado_em !== 'string'
  ) {
    return [];
  }

  return [
    {
      id: row.id,
      targetKind: row.alvo_tipo,
      targetId: row.alvo_id,
      text: row.texto,
      createdAt: row.criado_em,
    },
  ];
}

export function formatRecordDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}
