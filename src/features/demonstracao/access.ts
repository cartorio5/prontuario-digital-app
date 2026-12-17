/**
 * A demonstração visual só abre em desenvolvimento ou quando um preview
 * protegido define EXPO_PUBLIC_VISUAL_DEMO=1. O export de produção não liga esse valor.
 */
export function isVisualDemonstrationEnabled(
  dev: boolean = __DEV__,
  flag: string | undefined = process.env.EXPO_PUBLIC_VISUAL_DEMO,
): boolean {
  return dev || flag === '1';
}
