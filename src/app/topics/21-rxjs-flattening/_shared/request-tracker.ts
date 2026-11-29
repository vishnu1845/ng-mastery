import { Component, computed, input, signal } from '@angular/core';
import { Observable } from 'rxjs';

// SHARED BY THE FLATTENING LESSONS: pretend requests that report when they start, end or get cancelled

export interface TrackedRequest {
  label: string;
  /** ms since the tracker was reset */
  start: number;
  end: number | null;
  status: 'running' | 'done' | 'cancelled' | 'failed';
}

/** Emits each value at its own time (ms), then completes after the last one. */
export function emitAt<T>(items: [T, number][]): Observable<T> {
  return new Observable<T>((subscriber) => {
    const ids = items.map(([value, at]) => setTimeout(() => subscriber.next(value), at));
    const last = Math.max(...items.map(([, at]) => at));
    const end = setTimeout(() => subscriber.complete(), last + 1);
    return () => {
      ids.forEach(clearTimeout);
      clearTimeout(end);
    };
  });
}

/**
 * DEMO ONLY: makes fake requests and keeps a list of them, so the page can draw
 * every request as a bar: when it started, when it ended, and how.
 */
export class RequestTracker {
  readonly requests = signal<TrackedRequest[]>([]);
  /** The current time, kept moving while a request is running, so running bars grow. */
  readonly now = signal(0);
  readonly counts = computed(() => {
    const requests = this.requests();
    return {
      started: requests.length,
      done: requests.filter((r) => r.status === 'done').length,
      cancelled: requests.filter((r) => r.status === 'cancelled').length,
      failed: requests.filter((r) => r.status === 'failed').length,
      running: requests.filter((r) => r.status === 'running').length,
    };
  });

  private started = performance.now();
  private frame = 0;

  reset(): void {
    this.started = performance.now();
    this.requests.set([]);
    this.now.set(0);
  }

  /**
   * A request that answers `value` after `ms`. Unsubscribing before that cancels it.
   * With `failWith`, it errors with that message instead, like an HTTP 500.
   */
  request<T>(label: string, ms: number, value: T, failWith?: string): Observable<T> {
    return new Observable<T>((subscriber) => {
      // The first request starts the clock
      if (this.requests().length === 0) this.started = performance.now();
      const index = this.requests().length;
      this.requests.update((list) => [
        ...list,
        { label, start: this.elapsed(), end: null, status: 'running' },
      ]);
      this.tick();
      const id = setTimeout(() => {
        if (failWith) {
          this.finish(index, 'failed');
          subscriber.error(new Error(failWith));
          return;
        }
        this.finish(index, 'done');
        subscriber.next(value);
        subscriber.complete();
      }, ms);
      return () => {
        clearTimeout(id);
        if (this.requests()[index]?.status === 'running') this.finish(index, 'cancelled');
      };
    });
  }

  private finish(index: number, status: TrackedRequest['status']): void {
    const end = this.elapsed();
    this.requests.update((list) => list.map((r, i) => (i === index ? { ...r, end, status } : r)));
  }

  private elapsed(): number {
    return Math.round(performance.now() - this.started);
  }

  // Keeps `now` moving with the screen's refresh while anything is running
  private tick(): void {
    if (this.frame || typeof requestAnimationFrame === 'undefined') return;
    const loop = () => {
      this.now.set(this.elapsed());
      this.frame = this.counts().running > 0 ? requestAnimationFrame(loop) : 0;
    };
    this.frame = requestAnimationFrame(loop);
  }
}

/** Draws a RequestTracker: one bar per request, from its start to its end. */
@Component({
  selector: 'app-request-timeline',
  template: `
    <div class="timeline" role="list" [attr.aria-label]="label()">
      @for (request of tracker().requests(); track $index) {
        <div class="row" role="listitem" [attr.data-status]="request.status">
          <span class="label mono">{{ request.label }}</span>
          <div class="track">
            <span
              class="bar"
              [style.left.%]="(request.start / scale()) * 100"
              [style.width.%]="(((request.end ?? tracker().now()) - request.start) / scale()) * 100"
            ></span>
          </div>
          <span class="status mono">{{ statusText(request) }}</span>
        </div>
      } @empty {
        <p class="muted empty">No requests yet.</p>
      }
    </div>
    <p class="counts mono">
      <span
        >started: <strong class="started">{{ tracker().counts().started }}</strong></span
      >
      <span
        >finished: <strong class="done">{{ tracker().counts().done }}</strong></span
      >
      <span
        >cancelled: <strong class="cancelled">{{ tracker().counts().cancelled }}</strong></span
      >
    </p>
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--space-2);
      min-width: 0;
    }

    .timeline {
      display: grid;
      gap: 4px;
    }

    .row {
      display: grid;
      grid-template-columns: 5.5rem minmax(0, 1fr) 6.5rem;
      gap: var(--space-2);
      align-items: center;
      font-size: var(--fs-xs);
    }

    .label {
      color: var(--text-muted);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .track {
      position: relative;
      height: 0.85rem;
      border-bottom: 1px solid var(--border);
    }

    .bar {
      position: absolute;
      top: 0;
      bottom: 0;
      min-width: 2px;
      border-radius: 3px;
      background: var(--accent);
    }

    [data-status='running'] .bar {
      opacity: 0.55;
    }

    [data-status='cancelled'] .bar {
      background: repeating-linear-gradient(-45deg, var(--danger) 0 4px, transparent 4px 7px);
      border: 1px solid var(--danger);
    }

    .status {
      color: var(--text-muted);
    }

    [data-status='done'] .status {
      color: var(--success);
    }

    [data-status='cancelled'] .status,
    [data-status='failed'] .status {
      color: var(--danger);
    }

    [data-status='failed'] .bar {
      background: var(--danger);
    }

    .empty {
      margin: 0;
      font-size: var(--fs-sm);
    }

    .counts {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1) var(--space-4);
      margin: 0;
      color: var(--text-muted);
      font-size: var(--fs-xs);
    }

    @media (max-width: 30rem) {
      .row {
        grid-template-columns: 4.5rem minmax(0, 1fr) 5.5rem;
      }
    }
  `,
})
export class RequestTimeline {
  readonly tracker = input.required<RequestTracker>();
  /** How many ms the track stands for. 'auto' grows with the requests (for live demos). */
  readonly span = input<number | 'auto'>(2400);

  protected readonly scale = computed(() => {
    const span = this.span();
    if (span !== 'auto') return span;
    const tracker = this.tracker();
    const latest = Math.max(0, ...tracker.requests().map((r) => r.end ?? tracker.now()));
    return Math.max(2000, Math.ceil((latest * 1.15) / 500) * 500);
  });
  readonly label = input('Requests: one bar each, from start to end');

  protected statusText(request: TrackedRequest): string {
    if (request.status === 'running') return 'running…';
    const ms = (request.end ?? 0) - request.start;
    if (request.status === 'failed') return `✗ failed`;
    return request.status === 'done' ? `✓ ${ms} ms` : `✗ cancelled`;
  }
}
