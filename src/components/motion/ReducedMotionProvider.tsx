'use client';

import * as React from 'react';

export interface ReducedMotionContextValue {
  readonly reducedMotion: boolean;
  readonly systemReducedMotion: boolean;
  readonly overrideReducedMotion: boolean | null;
  readonly setOverrideReducedMotion: (next: boolean | null) => void;
}

const ReducedMotionContext = React.createContext<ReducedMotionContextValue>({
  reducedMotion: false,
  systemReducedMotion: false,
  overrideReducedMotion: null,
  setOverrideReducedMotion: () => {},
});

export function ReducedMotionProvider({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  const [systemReducedMotion, setSystemReducedMotion] = React.useState(false);
  const [overrideReducedMotion, setOverrideReducedMotion] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setSystemReducedMotion(mq.matches);
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemReducedMotion(event.matches);
    };
    mq.addEventListener('change', handleChange);
    return () => {
      mq.removeEventListener('change', handleChange);
    };
  }, []);

  const reducedMotion = overrideReducedMotion ?? systemReducedMotion;

  React.useEffect(() => {
    document.documentElement.setAttribute(
      'data-reduced-motion',
      reducedMotion ? 'true' : 'false',
    );
  }, [reducedMotion]);

  const value = React.useMemo<ReducedMotionContextValue>(
    () => ({
      reducedMotion,
      systemReducedMotion,
      overrideReducedMotion,
      setOverrideReducedMotion,
    }),
    [overrideReducedMotion, reducedMotion, systemReducedMotion],
  );

  return (
    <ReducedMotionContext.Provider value={value}>
      {children}
    </ReducedMotionContext.Provider>
  );
}

export function useReducedMotion(): ReducedMotionContextValue {
  return React.useContext(ReducedMotionContext);
}
