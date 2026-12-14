import { useCallback, useEffect, useState } from 'react';

import { loadFoundationStatus } from '@/features/foundation/load-foundation-status';
import type { FoundationViewState } from '@/types/foundation';

const LOAD_ERROR_MESSAGE = 'Não foi possível preparar o ambiente local.';

export function useFoundationStatus() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<FoundationViewState>({ status: 'loading' });

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((current) => current + 1);
  }, []);

  useEffect(() => {
    let isActive = true;

    loadFoundationStatus()
      .then((snapshot) => {
        if (isActive) {
          setState({ status: 'ready', snapshot });
        }
      })
      .catch((error: unknown) => {
        console.error('Falha ao ler o ambiente local da fundação.', error);
        if (isActive) {
          setState({ status: 'error', message: LOAD_ERROR_MESSAGE });
        }
      });

    return () => {
      isActive = false;
    };
  }, [attempt]);

  return { state, retry };
}
