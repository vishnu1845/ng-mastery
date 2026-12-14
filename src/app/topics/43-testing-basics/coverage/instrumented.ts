// SECTION WHAT A COVERAGE TOOL ADDS
// Coverage tools (istanbul, or V8's own counters) run a copy of your code with a counter on
// every statement and every branch. This is that copy of shipping-fee.ts, written by hand so
// you can watch the counters. `bug` swaps in a wrong fee to show what coverage cannot see.

export interface Hits {
  /** One counter per statement, in source order. */
  statements: number[];
  /** One counter per branch: [if true, if false], [>= 3000, < 3000], [express, not express]. */
  branches: number[];
  functions: number[];
}

/** The six statements, as the report lists them. */
export const STATEMENTS = [
  'if (total <= 0)',
  "throw new Error('Empty order')",
  'let fee = total >= 3000 ? 0 : 500',
  'if (express)',
  'fee += 800',
  'return fee',
];

export const emptyHits = (): Hits => ({
  statements: [0, 0, 0, 0, 0, 0],
  branches: [0, 0, 0, 0, 0, 0],
  functions: [0],
});

/** shippingFee with counters. */
export function instrumentedShippingFee(hits: Hits, bug = false) {
  return (total: number, express: boolean): number => {
    hits.functions[0]++;
    hits.statements[0]++;
    if (total <= 0) {
      hits.branches[0]++;
      hits.statements[1]++;
      throw new Error('Empty order');
    }
    hits.branches[1]++;
    hits.statements[2]++;
    let fee: number;
    if (total >= 3000) {
      hits.branches[2]++;
      fee = 0;
    } else {
      hits.branches[3]++;
      fee = 500;
    }
    hits.statements[3]++;
    if (express) {
      hits.branches[4]++;
      hits.statements[4]++;
      fee += bug ? 0 : 800;
    } else {
      hits.branches[5]++;
    }
    hits.statements[5]++;
    return fee;
  };
}

/** "83.33% (5/6)", the way the text reporter prints a column. */
export function percent(counters: number[]): string {
  const covered = counters.filter((count) => count > 0).length;
  const value = Math.round((covered / counters.length) * 10000) / 100;
  return `${value}% (${covered}/${counters.length})`;
}
