import type { SupabaseClient } from '@supabase/supabase-js';

import { getSupabaseClient } from '@/lib/supabase/client';

export interface LotListItem {
  id: string;
  productName: string;
  code: string;
  expiresOn: string;
  quantity: number;
}

export interface ProcedureListItem {
  id: string;
  name: string;
  state: string;
  lotId: string | null;
  quantity: number | null;
  createdAt: string;
}

export class InventoryAccessError extends Error {
  constructor() {
    super('Não foi possível ler os materiais desta clínica.');
    this.name = 'InventoryAccessError';
  }
}

export function createInventoryGateway(client: SupabaseClient = getSupabaseClient()) {
  return {
    async listLots(clinicId: string): Promise<LotListItem[]> {
      const lots = await client
        .from('lotes')
        .select('id, produto_id, codigo, validade, quantidade')
        .eq('clinica_id', clinicId)
        .order('codigo', { ascending: true });

      if (lots.error) {
        throw new InventoryAccessError();
      }

      const products = await client.from('produtos').select('id, nome').eq('clinica_id', clinicId);
      if (products.error) {
        throw new InventoryAccessError();
      }

      const names = new Map(
        ((products.data as { id?: unknown; nome?: unknown }[] | null) ?? [])
          .filter((row) => typeof row.id === 'string' && typeof row.nome === 'string')
          .map((row) => [row.id as string, row.nome as string]),
      );

      return ((lots.data as LotRow[] | null) ?? []).flatMap((row) => toLot(row, names));
    },

    async listProcedures(clinicId: string, patientId: string): Promise<ProcedureListItem[]> {
      const result = await client
        .from('procedimentos')
        .select('id, nome, estado, lote_id, quantidade, criado_em')
        .eq('clinica_id', clinicId)
        .eq('paciente_id', patientId)
        .order('criado_em', { ascending: false });

      if (result.error) {
        throw new InventoryAccessError();
      }

      return ((result.data as ProcedureRow[] | null) ?? []).flatMap(toProcedure);
    },

    async createLot(
      clinicId: string,
      input: { productName: string; code: string; expiresOn: string; quantity: number },
    ): Promise<string> {
      const result = await client.rpc('cadastrar_lote', {
        p_clinica_id: clinicId,
        p_produto_nome: input.productName.trim(),
        p_codigo: input.code.trim(),
        p_validade: input.expiresOn.trim(),
        p_quantidade: input.quantity,
        p_ficticio: true,
      });

      if (result.error || typeof result.data !== 'string') {
        throw new InventoryAccessError();
      }

      return result.data;
    },

    async createProcedure(
      clinicId: string,
      patientId: string,
      input: { name: string; lotId: string | null; quantity: number | null },
    ): Promise<string> {
      const result = await client.rpc('registrar_procedimento', {
        p_clinica_id: clinicId,
        p_paciente_id: patientId,
        p_nome: input.name.trim(),
        p_lote_id: input.lotId,
        p_quantidade: input.quantity,
        p_ficticio: true,
      });

      if (result.error || typeof result.data !== 'string') {
        throw new InventoryAccessError();
      }

      return result.data;
    },
  };
}

interface LotRow {
  id?: unknown;
  produto_id?: unknown;
  codigo?: unknown;
  validade?: unknown;
  quantidade?: unknown;
}

interface ProcedureRow {
  id?: unknown;
  nome?: unknown;
  estado?: unknown;
  lote_id?: unknown;
  quantidade?: unknown;
  criado_em?: unknown;
}

function toLot(row: LotRow, names: Map<string, string>): LotListItem[] {
  if (
    typeof row.id !== 'string' ||
    typeof row.produto_id !== 'string' ||
    typeof row.codigo !== 'string' ||
    typeof row.validade !== 'string' ||
    (typeof row.quantidade !== 'number' && typeof row.quantidade !== 'string')
  ) {
    return [];
  }

  const productName = names.get(row.produto_id);
  if (!productName) {
    return [];
  }

  return [
    {
      id: row.id,
      productName,
      code: row.codigo,
      expiresOn: row.validade,
      quantity: Number(row.quantidade),
    },
  ];
}

function toProcedure(row: ProcedureRow): ProcedureListItem[] {
  if (
    typeof row.id !== 'string' ||
    typeof row.nome !== 'string' ||
    typeof row.estado !== 'string' ||
    typeof row.criado_em !== 'string'
  ) {
    return [];
  }

  return [
    {
      id: row.id,
      name: row.nome,
      state: row.estado,
      lotId: typeof row.lote_id === 'string' ? row.lote_id : null,
      quantity: row.quantidade == null ? null : Number(row.quantidade),
      createdAt: row.criado_em,
    },
  ];
}
