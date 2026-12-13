import type { PotStage, SownPot } from './potTypes';

export function potStageLabel(pot: SownPot): string {
  if (pot.stage === 'seed') {
    return 'seed in the soil';
  }
  if (pot.stage === 'shoot') {
    return 'shoot above the rim';
  }
  if (pot.leafOpen) {
    return 'leaf, second leaf open';
  }
  return 'leaf';
}

export function nextPotStage(stage: PotStage): PotStage {
  if (stage === 'seed') {
    return 'shoot';
  }
  return 'leaf';
}
