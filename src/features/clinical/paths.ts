import type { Href } from 'expo-router';

/**
 * Endereços do aplicativo autenticado. A Fase 2 ainda usa dados fictícios,
 * mas estas rotas são o produto, não um catálogo separado.
 */
const PATHS: Record<string, string> = {
  inicio: '/',
  pacientes: '/pacientes',
  'paciente-novo': '/pacientes/novo',
  paciente: '/pacientes/ficha',
  configuracoes: '/configuracoes',
  perfil: '/configuracoes/perfil',
  prontuario: '/registro',
  anamnese: '/registro/anamnese',
  historico: '/registro/historico',
  evolucao: '/registro/evolucao',
  procedimentos: '/registro/procedimentos',
  materiais: '/registro/materiais',
  odontograma: '/registro/odontograma',
  'mapa-facial': '/registro/mapa-facial',
  galeria: '/documentos/galeria',
  'antes-depois': '/documentos/antes-depois',
  termos: '/documentos',
  'termo-editor': '/documentos/editor',
  consentimento: '/documentos/consentimento',
  assinatura: '/documentos/assinatura',
  'assinatura-remota': '/documentos/assinatura-remota',
  pdf: '/documentos/pdf',
  auditoria: '/documentos/auditoria',
  mapa: '/mapa',
  acesso: '/estados/acesso',
  carregamento: '/estados/carregamento',
  vazio: '/estados/vazio',
  erro: '/estados/erro',
  confirmacao: '/estados/confirmacao',
  busca: '/estados/busca',
  formulario: '/estados/formulario',
};

export function clinicalHref(id: string): Href {
  return (PATHS[id] ?? '/') as Href;
}
