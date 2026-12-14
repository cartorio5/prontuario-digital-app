import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { buildFoundationSnapshot } from '@/features/foundation/foundation-status';
import type { FoundationEnvironment, FoundationSnapshot } from '@/types/foundation';

export type EnvironmentReader = () => Promise<FoundationEnvironment>;

async function readLocalEnvironment(): Promise<FoundationEnvironment> {
  return {
    appVersion: Constants.expoConfig?.version ?? 'desconhecida',
    platform: Platform.OS,
  };
}

export async function loadFoundationStatus(
  readEnvironment: EnvironmentReader = readLocalEnvironment,
): Promise<FoundationSnapshot> {
  const environment = await readEnvironment();
  return buildFoundationSnapshot(environment);
}
