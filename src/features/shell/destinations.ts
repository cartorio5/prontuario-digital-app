import type { HomeLayout } from '@/lib/layout';

export type ShellEdge = 'top' | 'right' | 'bottom' | 'left';

export interface AppDestination {
  id: 'inicio' | 'pacientes' | 'registro' | 'documentos' | 'configuracoes';
  label: string;
  routeName: string;
  enabled: boolean;
}

const DESTINATIONS = [
  { id: 'inicio', label: 'Início', routeName: 'index', enabled: true },
  { id: 'pacientes', label: 'Pacientes', routeName: 'pacientes', enabled: true },
  { id: 'registro', label: 'Registro', routeName: 'registro', enabled: true },
  { id: 'documentos', label: 'Documentos', routeName: 'documentos', enabled: true },
  { id: 'configuracoes', label: 'Configurações', routeName: 'configuracoes', enabled: true },
] as const satisfies readonly AppDestination[];

export const SHELL_BACK_BEHAVIOR = 'firstRoute' as const;

export function visibleDestinations(): AppDestination[] {
  return DESTINATIONS.filter((destination) => destination.enabled);
}

export function shellTabPosition(layout: HomeLayout): 'bottom' | 'left' {
  return layout === 'tablet' ? 'left' : 'bottom';
}

export function shellEdges(layout: HomeLayout): readonly ShellEdge[] {
  return layout === 'tablet' ? ['top', 'right', 'bottom'] : ['top', 'left', 'right'];
}
