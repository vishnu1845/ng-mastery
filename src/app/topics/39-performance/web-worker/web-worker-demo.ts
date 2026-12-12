import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { ask, countAndWatch, LIMIT, Run, startWorker } from './prime-counter';

const describe = (run: Run) =>
  `${run.count.toLocaleString('en-US')} primes in ${Math.round(run.ms)} ms · frames painted meanwhile: ${run.frames}`;

/** Runs one request in a fresh worker, then stops the worker. */
async function withWorker<T>(use: (worker: Worker) => Promise<T>): Promise<T> {
  const worker = startWorker();
  try {
    return await use(worker);
  } finally {
    worker.terminate();
  }
}

/** Web workers, measured: a frozen page vs a free one, and what crosses postMessage. */
@Component({
  imports: [CaseList],
  selector: 'app-web-worker-demo',
  styleUrl: '../_shared/perf-lesson.scss',
  templateUrl: './web-worker-demo.html',
})
export default class WebWorkerDemo {
  private readonly destroyRef = inject(DestroyRef);
  private readonly spinner = viewChild.required<ElementRef<HTMLElement>>('spinner');
  protected readonly busy = signal(false);
  protected readonly result = signal('');
  protected readonly limit = LIMIT.toLocaleString('en-US');

  constructor() {
    // A JavaScript animation (not CSS): it stops whenever the main thread is busy
    afterNextRender(() => {
      let frame = 0;
      let running = true;
      const spin = () => {
        if (!running) return;
        this.spinner().nativeElement.style.transform = `rotate(${(frame += 6)}deg)`;
        requestAnimationFrame(spin);
      };
      requestAnimationFrame(spin);
      this.destroyRef.onDestroy(() => (running = false));
    });
  }

  protected async count(where: 'main' | 'worker'): Promise<void> {
    this.busy.set(true);
    this.result.set('counting…');
    await new Promise((resolve) => setTimeout(resolve, 50)); // paint "counting…" first
    this.result.set(
      `${where === 'main' ? 'Main thread' : 'Web worker'}: ${describe(await countAndWatch(where))}`,
    );
    this.busy.set(false);
  }

  protected readonly cases: Case[] = [
    {
      code: `countPrimes(${LIMIT}) on the main thread, with a 10 ms timer running`,
      run: async () => {
        const run = await countAndWatch('main');
        return `${run.count} primes · timer ticks while working: ${run.ticks} · frames: ${run.frames}`;
      },
    },
    {
      code: 'The same count in a web worker',
      run: async () => {
        const run = await countAndWatch('worker');
        return `${run.count} primes · timer ticks while working > 5: ${run.ticks > 5} · frames > 2: ${run.frames > 2}`;
      },
    },
    {
      code: 'Inside the worker: typeof document, typeof window, the global scope',
      run: () =>
        withWorker(async (worker) => {
          const reply = await ask(worker, { kind: 'info' });
          return reply.kind === 'info'
            ? `document: ${reply.document} · window: ${reply.window} · self: ${reply.scope}`
            : '?';
        }),
    },
    {
      code: 'postMessage({ id: 7, qty: 1 }): the worker sets qty = 99 and sends it back',
      run: () =>
        withWorker(async (worker) => {
          const order = { id: 7, qty: 1 };
          const reply = await ask(worker, { kind: 'edit', order });
          return reply.kind === 'edit'
            ? `the worker's copy: qty ${reply.order.qty} · the page's object: qty ${order.qty} · same object: ${reply.order === order}`
            : '?';
        }),
    },
    {
      code: 'worker.postMessage({ onDone: () => 1 })',
      run: () =>
        withWorker(async (worker) => {
          try {
            worker.postMessage({ onDone: () => 1 });
            return 'sent';
          } catch (error) {
            // the message quotes the function source, which minification changes: keep the rest
            const message = (error as Error).message.replace(
              /Worker': .+ could not/,
              "Worker': the function could not",
            );
            return `throws ${(error as Error).name}: ${message}`;
          }
        }),
    },
    {
      code: 'postMessage(buffer, [buffer]): transfer a 1 MB ArrayBuffer instead of copying it',
      run: () =>
        withWorker(async (worker) => {
          const buffer = new ArrayBuffer(1024 * 1024);
          const reply = await ask(worker, { kind: 'buffer', buffer }, [buffer]);
          return reply.kind === 'buffer'
            ? `the worker got ${reply.bytes} bytes · the page's buffer now has ${buffer.byteLength} bytes`
            : '?';
        }),
    },
  ];
}
