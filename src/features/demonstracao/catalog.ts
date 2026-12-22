export const VISUAL_DEMO_LABEL = 'Demonstração visual';

export type DemoGroup = 'Consultório' | 'Prontuário' | 'Documentos' | 'Estados';

export interface DemoDestination {
  id: string;
  title: string;
  group: DemoGroup;
  summary: string;
}

export const DEMO_DESTINATIONS = [
  { id: 'inicio', title: 'Dashboard', group: 'Consultório', summary: 'Agenda e atalhos do consultório exemplo.' },
  { id: 'pacientes', title: 'Pacientes', group: 'Consultório', summary: 'Busca, filtros e cartões fictícios.' },
  { id: 'paciente-novo', title: 'Cadastro de paciente', group: 'Consultório', summary: 'Formulário local, sem envio.' },
  { id: 'paciente', title: 'Perfil do paciente', group: 'Consultório', summary: 'Cabeçalho, dados e linha do tempo.' },
  { id: 'configuracoes', title: 'Configurações', group: 'Consultório', summary: 'Conta, clínica, aparência do aparelho e saída.' },
  { id: 'perfil', title: 'Perfil profissional', group: 'Consultório', summary: 'Identidade profissional fictícia.' },
  { id: 'prontuario', title: 'Prontuário', group: 'Prontuário', summary: 'Visão geral clínica demonstrativa.' },
  { id: 'anamnese', title: 'Anamnese', group: 'Prontuário', summary: 'Seções e campos do futuro formulário.' },
  { id: 'historico', title: 'Histórico clínico', group: 'Prontuário', summary: 'Linha do tempo fictícia.' },
  { id: 'evolucao', title: 'Evolução clínica', group: 'Prontuário', summary: 'Nota de evolução sem gravação.' },
  { id: 'procedimentos', title: 'Procedimentos', group: 'Prontuário', summary: 'Registros visuais de procedimentos.' },
  { id: 'materiais', title: 'Materiais e lotes', group: 'Prontuário', summary: 'Produtos e lotes de exemplo.' },
  { id: 'odontograma', title: 'Odontograma', group: 'Prontuário', summary: 'Arcada para seleção local.' },
  { id: 'mapa-facial', title: 'Mapa facial', group: 'Prontuário', summary: 'Regiões de harmonização.' },
  { id: 'galeria', title: 'Galeria', group: 'Documentos', summary: 'Fotografias ilustrativas, sem imagem real.' },
  { id: 'antes-depois', title: 'Antes e depois', group: 'Documentos', summary: 'Comparação visual fictícia.' },
  { id: 'termos', title: 'Termos', group: 'Documentos', summary: 'Modelos documentais de exemplo.' },
  { id: 'termo-editor', title: 'Editor de termo', group: 'Documentos', summary: 'Texto editável só nesta tela.' },
  { id: 'consentimento', title: 'Consentimento', group: 'Documentos', summary: 'Leitura de um termo fictício.' },
  { id: 'assinatura', title: 'Assinatura na tela', group: 'Documentos', summary: 'Traço local, sem valor jurídico.' },
  { id: 'assinatura-remota', title: 'Assinatura remota', group: 'Documentos', summary: 'Fluxo simulado, sem envio.' },
  { id: 'pdf', title: 'Visualização de PDF', group: 'Documentos', summary: 'Página documental desenhada na tela.' },
  { id: 'auditoria', title: 'Auditoria documental', group: 'Documentos', summary: 'Histórico visual de eventos fictícios.' },
  { id: 'acesso', title: 'Login', group: 'Estados', summary: 'Composição visual. A autenticação real fica em Entrar.' },
  { id: 'carregamento', title: 'Carregamento', group: 'Estados', summary: 'Espera desenhada, sem consulta.' },
  { id: 'vazio', title: 'Estado vazio', group: 'Estados', summary: 'Ausência de registros e o preenchido ao lado.' },
  { id: 'erro', title: 'Erro', group: 'Estados', summary: 'Falha simulada e recuperação local.' },
  { id: 'confirmacao', title: 'Confirmação', group: 'Estados', summary: 'Decisão visual sem efeito.' },
  { id: 'busca', title: 'Busca e filtros', group: 'Estados', summary: 'Pesquisa local na lista fictícia.' },
  { id: 'formulario', title: 'Formulário', group: 'Estados', summary: 'Validação visual, sem persistência.' },
] as const satisfies readonly DemoDestination[];

export type DemoScreenId = (typeof DEMO_DESTINATIONS)[number]['id'];

const DESTINATION_IDS = new Set<string>(DEMO_DESTINATIONS.map((item) => item.id));

export function isDemoScreenId(value: string): value is DemoScreenId {
  return DESTINATION_IDS.has(value);
}

export function demoHref(id: DemoScreenId): '/demonstracao' | `/demonstracao/${DemoScreenId}` {
  return id === 'inicio' ? '/demonstracao' : `/demonstracao/${id}`;
}

export function demoGroups(): DemoGroup[] {
  return ['Consultório', 'Prontuário', 'Documentos', 'Estados'];
}

/** Destinos de primeiro nível. As outras telas abrem a partir do fluxo, não desta lista. */
export const PRIMARY_NAV = [
  { group: 'Visão geral', items: [{ id: 'inicio', label: 'Painel' }] },
  { group: 'Pacientes', items: [{ id: 'pacientes', label: 'Lista de pacientes' }] },
  {
    group: 'Registro clínico',
    items: [
      { id: 'prontuario', label: 'Prontuário' },
      { id: 'odontograma', label: 'Odontograma' },
      { id: 'mapa-facial', label: 'Mapa facial' },
    ],
  },
  {
    group: 'Documentação',
    items: [
      { id: 'galeria', label: 'Fotografias' },
      { id: 'termos', label: 'Termos' },
    ],
  },
  {
    group: 'Sistema',
    items: [
      { id: 'configuracoes', label: 'Configurações' },
      { id: 'perfil', label: 'Perfil profissional' },
    ],
  },
] as const satisfies readonly { group: string; items: readonly { id: DemoScreenId; label: string }[] }[];
