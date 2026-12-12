/** Counts the primes below `limit` the slow way (trial division): a stand-in for any heavy work. */
export function countPrimes(limit: number): number {
  let count = 0;
  for (let n = 2; n < limit; n++) {
    let prime = true;
    for (let d = 2; d * d <= n; d++) {
      if (n % d === 0) {
        prime = false;
        break;
      }
    }
    if (prime) count++;
  }
  return count;
}

// MESSAGES between the page and the worker
export type WorkerRequest =
  | { kind: 'count'; limit: number }
  | { kind: 'info' }
  | { kind: 'edit'; order: { id: number; qty: number } }
  | { kind: 'buffer'; buffer: ArrayBuffer };

export type WorkerReply =
  | { kind: 'count'; count: number }
  | { kind: 'info'; document: string; window: string; scope: string }
  | { kind: 'edit'; order: { id: number; qty: number } }
  | { kind: 'buffer'; bytes: number };
