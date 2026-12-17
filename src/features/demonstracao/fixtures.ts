export const DEMO_PEOPLE = [
  {
    id: 'exemplo',
    name: 'Pessoa Exemplo',
    initials: 'PE',
    focus: 'Harmonização',
    status: 'Retorno',
    nextVisit: '18/12/2026 · 09:30',
    note: 'Retorno visual para acompanhar a região malar. Nenhum dado clínico real.',
  },
  {
    id: 'modelo',
    name: 'Pessoa Modelo',
    initials: 'PM',
    focus: 'Odontologia',
    status: 'Avaliação',
    nextVisit: '18/12/2026 · 11:00',
    note: 'Avaliação demonstrativa da arcada superior. Sem registro em banco.',
  },
  {
    id: 'rascunho',
    name: 'Pessoa Rascunho',
    initials: 'PR',
    focus: 'Avaliação',
    status: 'Novo',
    nextVisit: 'Sem horário',
    note: 'Ficha aberta apenas para mostrar o cadastro. Não será salva.',
  },
] as const;

export const DEMO_TERM = `Termo de consentimento — versão demonstrativa

Pessoa Exemplo declara, somente nesta prévia, que leu a explicação visual do procedimento fictício de harmonização da região malar.

Este documento não identifica uma pessoa real, não coleta assinatura válida e não autoriza atendimento.

Profissional Exemplo · registro demonstrativo EX-0000.`;

export const UPPER_TEETH = ['18', '17', '16', '15', '14', '13', '12', '11', '21', '22', '23', '24', '25', '26', '27', '28'];
export const LOWER_TEETH = ['48', '47', '46', '45', '44', '43', '42', '41', '31', '32', '33', '34', '35', '36', '37', '38'];

export const FACE_ZONES = [
  'Testa',
  'Glabela',
  'Região periorbital',
  'Malar',
  'Sulco nasogeniano',
  'Lábios',
  'Mento',
  'Mandíbula',
] as const;

export const DEMO_MATERIALS = [
  { product: 'Ácido hialurônico exemplo', lot: 'LOTE-DEMO-01', until: '08/2027', amount: '2 seringas' },
  { product: 'Toxina botulínica exemplo', lot: 'LOTE-DEMO-02', until: '03/2027', amount: '1 frasco' },
  { product: 'Anestésico exemplo', lot: 'LOTE-DEMO-03', until: '01/2027', amount: '4 tubetes' },
] as const;
