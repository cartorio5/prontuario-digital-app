import { useSyncExternalStore } from 'react';
import { Appearance, type ColorSchemeName } from 'react-native';

let clientScheme: ColorSchemeName = 'light';
const listeners = new Set<() => void>();
let watching = false;

function readSystemScheme(): ColorSchemeName {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  return Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
}

function emitSchemeChange() {
  const next = readSystemScheme();
  if (next === clientScheme) {
    return;
  }

  clientScheme = next;
  listeners.forEach((listener) => listener());
}

function ensureWatching() {
  if (watching || typeof window === 'undefined') {
    return;
  }

  watching = true;
  clientScheme = readSystemScheme();

  const media = window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', emitSchemeChange);
  Appearance.addChangeListener(emitSchemeChange);
}

function subscribe(onStoreChange: () => void) {
  ensureWatching();
  listeners.add(onStoreChange);
  return () => {
    listeners.delete(onStoreChange);
  };
}

function getClientSnapshot(): ColorSchemeName {
  ensureWatching();
  clientScheme = readSystemScheme();
  return clientScheme;
}

function getServerSnapshot(): ColorSchemeName {
  return 'light';
}

/**
 * A web começa no tema claro, igual ao HTML inicial.
 * O esquema do sistema entra no quadro seguinte, sem divergir na hidratação.
 */
export function useColorScheme(): ColorSchemeName {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
