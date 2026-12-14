export type FoundationItemState = 'implementado' | 'planejado';

export interface FoundationItem {
  id: string;
  title: string;
  detail: string;
  state: FoundationItemState;
}

export interface FoundationEnvironment {
  appVersion: string;
  platform: string;
}

export interface FoundationSnapshot {
  productName: string;
  phaseLabel: string;
  notice: string;
  environment: FoundationEnvironment;
  items: FoundationItem[];
}

export type FoundationViewState =
  | { status: 'loading' }
  | { status: 'ready'; snapshot: FoundationSnapshot }
  | { status: 'error'; message: string };
