/** Largura a partir da qual o layout passa a usar colunas de tablet. */
export const TABLET_MIN_WIDTH = 768;

export type HomeLayout = 'phone' | 'tablet';

export function getHomeLayout(width: number): HomeLayout {
  return width >= TABLET_MIN_WIDTH ? 'tablet' : 'phone';
}

export function getHomeContentMaxWidth(layout: HomeLayout): number {
  return layout === 'tablet' ? 1040 : 640;
}
