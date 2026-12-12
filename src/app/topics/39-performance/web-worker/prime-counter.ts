import { countPrimes, WorkerReply, WorkerRequest } from './primes';

/** Starts the worker. The build bundles primes.worker.ts as its own file because of this exact form. */
export function startWorker(): Worker {
  return new Worker(new URL('./primes.worker', import.meta.url), { type: 'module' });
}

/** Sends one request and waits for the reply. */
export function ask(
  worker: Worker,
  request: WorkerRequest,
  transfer: Transferable[] = [],
): Promise<WorkerReply> {
  return new Promise((resolve, reject) => {
    worker.addEventListener('message', (event) => resolve(event.data as WorkerReply), {
      once: true,
    });
    worker.addEventListener('error', (event) => reject(new Error(event.message)), { once: true });
    worker.postMessage(request, transfer);
  });
}

export const LIMIT = 2_000_000;

/** What happened while the primes were counted. */
export interface Run {
  count: number;
  ms: number;
  /** Frames the page painted meanwhile: 0 means the page was frozen. */
  frames: number;
  /** 10 ms timer callbacks that ran meanwhile. */
  ticks: number;
}

/** Counts the primes on the main thread or in the worker, and watches the page while it works. */
export async function countAndWatch(where: 'main' | 'worker'): Promise<Run> {
  let working = true;
  let frames = 0;
  let ticks = 0;
  const onFrame = () => {
    if (!working) return;
    frames++;
    requestAnimationFrame(onFrame);
  };
  requestAnimationFrame(onFrame);
  const timer = setInterval(() => working && ticks++, 10);
  await new Promise((resolve) => setTimeout(resolve, 50)); // let the page settle first
  frames = ticks = 0;

  const start = performance.now();
  let count: number;
  if (where === 'main') {
    count = countPrimes(LIMIT);
  } else {
    const worker = startWorker();
    const reply = await ask(worker, { kind: 'count', limit: LIMIT });
    worker.terminate();
    count = reply.kind === 'count' ? reply.count : -1;
  }
  const ms = performance.now() - start;
  working = false;
  clearInterval(timer);
  return { count, ms, frames, ticks };
}
