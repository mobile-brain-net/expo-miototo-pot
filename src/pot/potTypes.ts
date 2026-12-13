export type PotStage = 'seed' | 'shoot' | 'leaf';

export type SownPot = {
  id: string;
  /** Place on the row. Never a fourth pot. */
  place: string;
  sowDay: string;
  stage: PotStage;
  /** After leaf, a second leaf opens. Stage name stays leaf. */
  leafOpen: boolean;
};

export type PotAdvance = {
  id: string;
  potId: string;
  place: string;
  fromStage: PotStage;
  toStage: PotStage;
  at: string;
};

export type PotRowState = {
  pots: SownPot[];
  advances: PotAdvance[];
};
