import { useSyncExternalStore } from 'react';
import { Appearance, type ColorSchemeName } from 'react-native';

let clientScheme: ColorSchemeName = 'light';
let hasResolvedClientScheme = false;

function readSystemScheme(): ColorSchemeName {
  return Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
}

function subscribe(onStoreChange: () => void) {
  const publish = () => {
    const next = readSystemScheme();
    if (hasResolvedClientScheme && next === clientScheme) {
      return;
    }
    hasResolvedClientScheme = true;
    clientScheme = next;
    onStoreChange();
  };

  const subscription = Appearance.addChangeListener(publish);
  const frame = requestAnimationFrame(publish);

  return () => {
    cancelAnimationFrame(frame);
    subscription.remove();
  };
}

function getClientSnapshot(): ColorSchemeName {
  return hasResolvedClientScheme ? clientScheme : 'light';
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
