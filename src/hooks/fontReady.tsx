import { createContext, useContext, type ReactNode } from 'react';

const FontReadyContext = createContext(true);

export function FontReadyProvider({
  ready,
  children,
}: {
  ready: boolean;
  children: ReactNode;
}) {
  return <FontReadyContext.Provider value={ready}>{children}</FontReadyContext.Provider>;
}

export function useFontReady(): boolean {
  return useContext(FontReadyContext);
}
