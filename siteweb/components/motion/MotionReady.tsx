"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useReducedMotion } from "motion/react";

const MotionReadyContext = createContext({
  ready: false,
  markReady: () => undefined as void,
});

export function MotionReadyProvider({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(false);
  const markReady = useCallback(() => setReady(true), []);
  const value = useMemo(
    () => ({
      ready: Boolean(reduce) || ready,
      markReady,
    }),
    [ready, reduce, markReady],
  );
  return <MotionReadyContext.Provider value={value}>{children}</MotionReadyContext.Provider>;
}

export function useMotionReady() {
  return useContext(MotionReadyContext).ready;
}

export function useMarkMotionReady() {
  return useContext(MotionReadyContext).markReady;
}
