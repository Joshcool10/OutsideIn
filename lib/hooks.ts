"use client";

import { useEffect, useState } from "react";

// Zustand + localStorage can cause SSR/client hydration mismatches.
// Use this small hook to render only after the store has hydrated.
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
