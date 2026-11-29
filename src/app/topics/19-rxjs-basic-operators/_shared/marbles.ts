import { Component, computed, input, signal } from '@angular/core';
import { interval, map, Observable, Subscription, take } from 'rxjs';

// SHARED BY THE RXJS OPERATOR TOPICS (19 to 22): record Observables on a timeline, then draw it

export interface Marble {
  kind: 'next' | 'error' | 'complete';
  value: string;
  /** Milliseconds since the run started. */
  at: number;
}

/** One line of the diagram: an Observable to record, and the code that made it. */
export interface LaneSpec {
  code: string;
  source$: Observable<unknown>;
  /** The source lane: drawn above the others. */
  input?: boolean;
  /** How to print a value in a marble. Default: marbleText. */
  show?: (value: never) => string;
}

export interface Lane {
  code: string;
  input: boolean;
  marbles: Marble[];
}

/** Emits the values one by one, `every` ms apart (the first after `every` ms), then completes. */
export function emitEvery<T>(values: T[], every: number): Observable<T> {
  return interval(every).pipe(
    take(values.length),
    map((index) => values[index]),
  );
}

/** Short text for a value, so it fits in a marble. */
export function marbleText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value instanceof Event) return value.type;
  if (typeof value === 'object' && value !== null) return JSON.stringify(value);
  return String(value);
}

/**
 * DEMO ONLY: subscribes to every lane at the same moment and writes down
 * each value, the end, or the error, with its time.
 * With the 'steps' clock, `at` is a step number instead: call `step()` before each action.
 */
export class MarbleRun {
  readonly lanes = signal<Lane[]>([]);
  readonly running = signal(false);
  /** Goes up on every play(), so the playhead animation restarts. */
  readonly runId = signal(0);

  private subscriptions = new Subscription();
  private started = 0;
  private open = 0;
  private steps = 0;

  constructor(readonly clock: 'ms' | 'steps' = 'ms') {}

  /** Steps clock only: the next values land one step further right. */
  step(): void {
    this.steps++;
  }

  play(specs: LaneSpec[]): void {
    this.stop();
    this.started = performance.now();
    this.steps = 0;
    this.runId.update((id) => id + 1);
    this.lanes.set(specs.map((spec) => ({ code: spec.code, input: !!spec.input, marbles: [] })));
    this.running.set(true);
    this.open = specs.length;

    specs.forEach((spec, index) => {
      this.subscriptions.add(
        spec.source$.subscribe({
          next: (value) =>
            this.add(index, 'next', spec.show ? spec.show(value as never) : marbleText(value)),
          error: (error: Error) => {
            this.add(index, 'error', error.message);
            this.laneDone();
          },
          complete: () => {
            this.add(index, 'complete', '');
            this.laneDone();
          },
        }),
      );
    });
  }

  /** Unsubscribes every lane. Lanes that never complete are stopped here. */
  stop(): void {
    this.subscriptions.unsubscribe();
    this.subscriptions = new Subscription();
    this.running.set(false);
  }

  private add(index: number, kind: Marble['kind'], value: string): void {
    const at = this.clock === 'steps' ? this.steps : Math.round(performance.now() - this.started);
    this.lanes.update((lanes) =>
      lanes.map((lane, i) =>
        i === index ? { ...lane, marbles: [...lane.marbles, { kind, value, at }] } : lane,
      ),
    );
  }

  private laneDone(): void {
    this.open--;
    if (this.open === 0) this.running.set(false);
  }
}

interface Placed extends Marble {
  /** Position on the line, 0 to 100. */
  left: number;
}

/** Marbles closer than this (in % of the line) are nudged apart, so sync values stay readable. */
const MIN_GAP = 3.2;

/** Draws a MarbleRun: one line per lane, a dot per value, | for complete, ✗ for error. */
@Component({
  selector: 'app-marble-diagram',
  template: `
    <div class="diagram" role="group" [attr.aria-label]="label()">
      @for (lane of placed(); track $index; let index = $index) {
        <div class="lane" [class.is-input]="lane.input" [attr.data-lane]="index">
          <span class="code mono">{{ lane.code }}</span>
          <div class="track">
            <span class="line"></span>
            @for (marble of lane.marbles; track $index) {
              <span
                class="marble mono"
                [attr.data-kind]="marble.kind"
                [style.left.%]="marble.left"
                [attr.title]="marble.at + ' ms'"
                >{{
                  marble.kind === 'next' ? marble.value : marble.kind === 'error' ? '✗' : ''
                }}</span
              >
            }
          </div>
        </div>
      }
      @if (run().running() && run().clock === 'ms') {
        @for (id of [run().runId()]; track id) {
          <span class="playhead" [style.animation-duration.ms]="span()"></span>
        }
      }
      <div class="axis mono" aria-hidden="true">
        <span>0</span>
        <span>{{ span() }} {{ run().clock === 'ms' ? 'ms' : 'steps' }}</span>
      </div>
    </div>
  `,
  styles: `
    // NARROW SCREENS: the diagram keeps a readable width and scrolls sideways as one piece
    :host {
      display: block;
      min-width: 0;
      overflow-x: auto;
      overscroll-behavior-x: contain;
    }

    .diagram {
      position: relative;
      display: grid;
      gap: var(--space-2);
      min-width: 34rem;
    }

    .lane {
      display: grid;
      gap: 2px;
    }

    .code {
      color: var(--text-muted);
      font-size: var(--fs-xs);
      overflow-wrap: anywhere;
    }

    .is-input .code {
      color: var(--text);
    }

    // THE LINE: values sit on it, left to right in time
    .track {
      position: relative;
      height: 1.9rem;
      margin: 0 0.9rem;
    }

    .line {
      position: absolute;
      inset: 50% 0 auto;
      height: 1px;
      background: var(--border-strong);
    }

    .marble {
      position: absolute;
      top: 50%;
      display: grid;
      place-items: center;
      min-width: 1.6rem;
      height: 1.6rem;
      padding: 0 0.35rem;
      border: 1.5px solid var(--accent);
      border-radius: 999px;
      background: var(--surface);
      color: var(--text);
      font-size: 0.7rem;
      white-space: nowrap;
      transform: translate(-50%, -50%);
      animation: drop 180ms var(--ease);

      &[data-kind='complete'] {
        min-width: 0;
        width: 2px;
        height: 1.4rem;
        padding: 0;
        border: 0;
        border-radius: 0;
        background: var(--text);
      }

      &[data-kind='error'] {
        border-color: var(--danger);
        color: var(--danger);
      }
    }

    .is-input .marble[data-kind='next'] {
      border-color: var(--text-muted);
    }

    @keyframes drop {
      from {
        opacity: 0;
        transform: translate(-50%, -80%);
      }
    }

    // PLAYHEAD: sweeps across the lines while the run is on
    .playhead {
      position: absolute;
      top: 0;
      bottom: 1.4rem;
      left: 0.9rem;
      width: 1px;
      background: var(--accent);
      opacity: 0.5;
      animation: sweep linear forwards;
      pointer-events: none;
    }

    @keyframes sweep {
      to {
        left: calc(100% - 0.9rem);
      }
    }

    .axis {
      display: flex;
      justify-content: space-between;
      margin: 0 0.9rem;
      color: var(--text-faint);
      font-size: var(--fs-xs);
    }

    @media (prefers-reduced-motion: reduce) {
      .marble {
        animation: none;
      }

      .playhead {
        display: none;
      }
    }
  `,
})
export class MarbleDiagram {
  readonly run = input.required<MarbleRun>();
  /** How many ms (or steps) the line stands for. */
  readonly span = input(3000);
  readonly label = input('Marble diagram: each line is one Observable, time runs left to right');

  protected readonly placed = computed(() =>
    this.run()
      .lanes()
      .map((lane) => {
        let previous = -Infinity;
        const marbles: Placed[] = lane.marbles.map((marble) => {
          const raw = Math.min(100, (marble.at / this.span()) * 100);
          const left = Math.min(100, Math.max(raw, previous + MIN_GAP));
          previous = left;
          return { ...marble, left };
        });
        return { ...lane, marbles };
      }),
  );
}
