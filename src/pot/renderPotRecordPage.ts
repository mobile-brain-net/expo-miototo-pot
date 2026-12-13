import { potColors } from '../theme/potColors';
import { potStageLabel } from './potStageLabel';
import type { PotAdvance, SownPot } from './potTypes';

function escapePotPage(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function renderPotRecordPage(input: {
  pots: readonly SownPot[];
  advances: readonly PotAdvance[];
}): string {
  const potLines = input.pots
    .map((pot) => {
      return `<li><span>${escapePotPage(pot.place)}</span><em>Sown ${escapePotPage(pot.sowDay)} · ${escapePotPage(potStageLabel(pot))}</em></li>`;
    })
    .join('');

  const advanceLines =
    input.advances.length === 0
      ? '<p class="empty">No pot has been advanced yet.</p>'
      : `<ul>${input.advances
          .slice(0, 24)
          .map((row) => {
            return `<li><span>${escapePotPage(row.place)}</span><em>${escapePotPage(row.fromStage)} to ${escapePotPage(row.toStage)}</em></li>`;
          })
          .join('')}</ul>`;

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  body { margin: 0; padding: 24px 20px 48px; background: ${potColors.field}; color: ${potColors.mark}; font-family: sans-serif; }
  h1 { font-size: 28px; margin: 0 0 8px; }
  .lead { color: ${potColors.accent}; font-size: 16px; line-height: 1.4; margin: 0 0 6px; }
  h2 { font-size: 13px; letter-spacing: 0.4px; text-transform: uppercase; color: ${potColors.accent}; margin: 22px 0 0; }
  ul { list-style: none; padding: 0; margin: 0; }
  li { padding: 10px 0; border-top: 1px solid rgba(255,106,0,0.35); font-size: 17px; }
  em { font-style: normal; display: block; margin-top: 2px; color: ${potColors.accent}; font-size: 13px; }
  .empty { color: ${potColors.accent}; }
</style>
</head>
<body>
  <h1>Sowing record</h1>
  <p class="lead">Three pots already sown. The row does not take another pot.</p>
  <h2>Each pot</h2>
  <ul>${potLines}</ul>
  <h2>Advances</h2>
  ${advanceLines}
</body>
</html>`;
}
