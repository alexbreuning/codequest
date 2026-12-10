import type { Region } from './schema';
import { apl } from './apl';
import { haskell } from './haskell';
import { fsharp } from './fsharp';

export const regions: Region[] = [apl, haskell, fsharp];

export function findLevel(levelId: string) {
  for (const region of regions) {
    const index = region.levels.findIndex((l) => l.id === levelId);
    if (index >= 0) return { region, index, level: region.levels[index] };
  }
  return undefined;
}
