import { useSyncExternalStore } from 'react';

import { getPotSnapshot, subscribePotRow } from './potStore';
import type { PotAdvance, SownPot } from './potTypes';

export function usePotRow(): {
  ready: boolean;
  pots: readonly SownPot[];
  advances: readonly PotAdvance[];
} {
  const snapshot = useSyncExternalStore(subscribePotRow, getPotSnapshot, getPotSnapshot);
  return {
    ready: snapshot.ready,
    pots: snapshot.row.pots,
    advances: snapshot.row.advances,
  };
}
