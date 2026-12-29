import { daysBetween } from '@core/platform/days';

/**
 * The same challenge for everybody on the same day. The step jumps between the sections of the
 * list, and visits every challenge once before the first one comes back.
 */
export function pickForDay<T>(items: readonly T[], day: string): T {
  const count = Math.max(0, daysBetween('2027-01-01', day));
  return items[(count * stepFor(items.length)) % items.length];
}

/** About 0.4 of the list, and no common factor with its length, so no item is left out. */
function stepFor(length: number): number {
  let step = Math.max(1, Math.round(length * 0.4));
  while (commonFactor(step, length) !== 1) step++;
  return step;
}

const commonFactor = (a: number, b: number): number => (b === 0 ? a : commonFactor(b, a % b));
