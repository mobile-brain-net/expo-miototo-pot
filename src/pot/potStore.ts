import AsyncStorage from '@react-native-async-storage/async-storage';

import { nextPotStage } from './potStageLabel';
import type { PotAdvance, PotRowState, SownPot } from './potTypes';

const STORAGE_KEY = 'miototo.pot.row.v1';

type PotSnapshot = {
  ready: boolean;
  row: PotRowState;
};

type Listener = () => void;

function seedPots(): SownPot[] {
  return [
    {
      id: 'pot-sill-clay',
      place: 'Sill clay',
      sowDay: 'Monday',
      stage: 'seed',
      leafOpen: false,
    },
    {
      id: 'pot-bench-basin',
      place: 'Bench basin',
      sowDay: 'Last Thursday',
      stage: 'shoot',
      leafOpen: false,
    },
    {
      id: 'pot-door-trough',
      place: 'Door trough',
      sowDay: 'Twelve days back',
      stage: 'leaf',
      leafOpen: false,
    },
  ];
}

function seedRow(): PotRowState {
  return { pots: seedPots(), advances: [] };
}

let row: PotRowState = seedRow();
let ready = false;
let snapshot: PotSnapshot = { ready, row };
const listeners = new Set<Listener>();
let hydratePromise: Promise<void> | null = null;
let writeChain: Promise<void> = Promise.resolve();

function commit(next: PotRowState, isReady: boolean) {
  row = next;
  ready = isReady;
  snapshot = { ready, row };
  listeners.forEach((listener) => listener());
}

function persist() {
  const payload = JSON.stringify(row);
  writeChain = writeChain
    .then(() => AsyncStorage.setItem(STORAGE_KEY, payload))
    .then(() => undefined)
    .catch(() => undefined);
}

function makeAdvanceId(): string {
  return `sow-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

function normalizeRow(value: unknown): PotRowState {
  const seeded = seedPots();
  if (!value || typeof value !== 'object') {
    return seedRow();
  }
  const raw = value as Partial<PotRowState>;
  if (!Array.isArray(raw.pots) || raw.pots.length !== 3) {
    return seedRow();
  }
  const pots: SownPot[] = [];
  for (const seed of seeded) {
    const match = raw.pots.find((entry) => entry && typeof entry === 'object' && (entry as SownPot).id === seed.id);
    if (!match || typeof match !== 'object') {
      pots.push(seed);
      continue;
    }
    const entry = match as Partial<SownPot>;
    const stage = entry.stage === 'seed' || entry.stage === 'shoot' || entry.stage === 'leaf' ? entry.stage : seed.stage;
    pots.push({
      id: seed.id,
      place: seed.place,
      sowDay: seed.sowDay,
      stage,
      leafOpen: stage === 'leaf' ? Boolean(entry.leafOpen) : false,
    });
  }
  if (pots.length !== 3) {
    return seedRow();
  }

  const advances: PotAdvance[] = [];
  if (Array.isArray(raw.advances)) {
    for (const entry of raw.advances) {
      if (!entry || typeof entry !== 'object') {
        continue;
      }
      const rec = entry as Partial<PotAdvance>;
      if (
        typeof rec.id !== 'string' ||
        typeof rec.potId !== 'string' ||
        typeof rec.place !== 'string' ||
        typeof rec.at !== 'string' ||
        (rec.fromStage !== 'seed' && rec.fromStage !== 'shoot' && rec.fromStage !== 'leaf') ||
        (rec.toStage !== 'seed' && rec.toStage !== 'shoot' && rec.toStage !== 'leaf')
      ) {
        continue;
      }
      advances.push({
        id: rec.id,
        potId: rec.potId,
        place: rec.place,
        fromStage: rec.fromStage,
        toStage: rec.toStage,
        at: rec.at,
      });
    }
  }

  return { pots, advances };
}

export function subscribePotRow(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getPotSnapshot(): PotSnapshot {
  return snapshot;
}

export function hydratePotRow(): Promise<void> {
  if (!hydratePromise) {
    hydratePromise = loadPotRow();
  }
  return hydratePromise;
}

async function loadPotRow(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      commit(seedRow(), true);
      persist();
      return;
    }
    commit(normalizeRow(JSON.parse(raw) as unknown), true);
  } catch {
    commit(seedRow(), true);
  }
}

/** Advance one sown pot. Never adds a pot. */
export function advancePotStage(potId: string): { place: string; toStage: SownPot['stage']; leafOpen: boolean } | null {
  const current = row.pots.find((pot) => pot.id === potId);
  if (!current) {
    return null;
  }

  const toStage = nextPotStage(current.stage);
  const leafOpen = current.stage === 'leaf' ? true : current.leafOpen;
  const rec: PotAdvance = {
    id: makeAdvanceId(),
    potId: current.id,
    place: current.place,
    fromStage: current.stage,
    toStage,
    at: new Date().toISOString(),
  };

  const pots = row.pots.map((pot) =>
    pot.id === potId
      ? {
          ...pot,
          stage: toStage,
          leafOpen,
        }
      : pot,
  );

  commit(
    {
      pots,
      advances: [rec, ...row.advances],
    },
    ready,
  );
  persist();
  return { place: current.place, toStage, leafOpen };
}

export function restoreSownPots(): void {
  commit(seedRow(), ready);
  persist();
}
