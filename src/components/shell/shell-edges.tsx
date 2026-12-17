import { createContext, use, type ReactNode } from 'react';

import type { ShellEdge } from '@/features/shell/destinations';

const ShellEdgesContext = createContext<readonly ShellEdge[] | null>(null);

export function ShellEdgesProvider({
  edges,
  children,
}: {
  edges: readonly ShellEdge[];
  children: ReactNode;
}) {
  return <ShellEdgesContext.Provider value={edges}>{children}</ShellEdgesContext.Provider>;
}

export function useShellEdges(): readonly ShellEdge[] | null {
  return use(ShellEdgesContext);
}
