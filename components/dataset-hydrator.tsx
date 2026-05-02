"use client";

import * as React from "react";
import { useDatasetStore } from "@/lib/store/dataset";

/**
 * Reads the persisted ParsedDataset from IndexedDB once on mount and
 * populates the Zustand store. Renders nothing.
 */
export function DatasetHydrator() {
  const hydrate = useDatasetStore((s) => s.hydrate);
  React.useEffect(() => {
    void hydrate();
  }, [hydrate]);
  return null;
}
