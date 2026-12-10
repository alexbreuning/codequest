import type { LangId, Runner } from './runner';
import { aplRunner } from './apl';
import { haskellRunner } from './haskell';
import { fsharpRunner } from './fsharp';

export const runners: Record<LangId, Runner> = {
  apl: aplRunner,
  haskell: haskellRunner,
  fsharp: fsharpRunner,
};
export * from './runner';
