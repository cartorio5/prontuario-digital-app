import type { ReactNode } from 'react';

import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { LoadingState } from '@/components/ui/loading-state';
import type { AsyncFrame } from '@/features/clinical/models';

export function AsyncFrameView({ frame, children }: { frame: AsyncFrame; children: ReactNode }) {
  if (frame.status === 'loading') {
    return <LoadingState label="Carregando a ficha" detail="A tela espera os dados. Nada é gravado neste estado." />;
  }

  if (frame.status === 'error') {
    return (
      <ErrorState
        title={frame.errorTitle}
        message={frame.errorMessage}
        onRetry={frame.onRetry ?? (() => undefined)}
      />
    );
  }

  if (frame.status === 'empty') {
    return <EmptyState title={frame.emptyTitle} message={frame.emptyMessage} />;
  }

  return children;
}
