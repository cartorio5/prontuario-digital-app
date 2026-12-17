export const DEMONSTRATION_LABEL = 'DEMONSTRAÇÃO';

export interface DemonstrationPerson {
  id: string;
  name: string;
  note: string;
}

/** Pessoas inventadas para o desenho das telas. Sem CPF, foto ou contato. */
export const demonstrationPeople: readonly DemonstrationPerson[] = [
  {
    id: 'demo-pessoa-1',
    name: 'Pessoa Exemplo',
    note: 'Registro fictício usado apenas na prévia visual.',
  },
  {
    id: 'demo-pessoa-2',
    name: 'Pessoa Modelo',
    note: 'Registro fictício usado apenas na prévia visual.',
  },
];

export const demonstrationTimeline = [
  'Anamnese de apresentação',
  'Evolução de apresentação',
  'Termo de apresentação',
] as const;

export const odontogramLabels = [
  '18',
  '17',
  '16',
  '15',
  '14',
  '13',
  '12',
  '11',
  '21',
  '22',
  '23',
  '24',
  '25',
  '26',
  '27',
  '28',
] as const;
