import { HttpContextToken, HttpInterceptorFn } from '@angular/common/http';
import { Component, inject, Service, signal } from '@angular/core';
import { finalize } from 'rxjs';

/** Wait this long before showing the bar: fast requests never flash it. */
export const SHOW_AFTER_MS = 200;

/** Requests that should not show the bar (background polling, autosave). */
export const SKIP_LOADER = new HttpContextToken<boolean>(() => false);

/** Counts running requests. A count, not a true/false flag: the first to finish must not hide it. */
@Service()
export class LoadingStore {
  readonly active = signal(0);
  readonly visible = signal(false);
  private timer?: ReturnType<typeof setTimeout>;

  start(): void {
    this.active.update((count) => count + 1);
    if (this.active() === 1) this.timer = setTimeout(() => this.show(true), SHOW_AFTER_MS);
  }

  stop(): void {
    this.active.update((count) => Math.max(0, count - 1));
    if (this.active() === 0) {
      clearTimeout(this.timer);
      this.show(false);
    }
  }

  protected show(visible: boolean): void {
    this.visible.set(visible);
  }
}

/** Every request through HttpClient moves the count; finalize runs on success, error and cancel. */
export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.context.get(SKIP_LOADER)) return next(req);
  const loading = inject(LoadingStore);
  loading.start();
  return next(req).pipe(finalize(() => loading.stop()));
};

/** The bar at the top of the page. */
@Component({
  selector: 'app-top-loader',
  template: `
    @if (loading.visible()) {
      <div class="bar" role="progressbar" aria-label="Loading"></div>
    }
  `,
  styles: `
    :host {
      display: block;
      height: 4px;
      overflow: hidden;
      border-radius: var(--radius-pill);
      background: var(--border);
    }
    .bar {
      width: 40%;
      height: 100%;
      background: var(--accent);
      animation: slide 1s ease-in-out infinite;
    }
    @keyframes slide {
      from {
        transform: translateX(-100%);
      }
      to {
        transform: translateX(250%);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .bar {
        width: 100%;
        animation: none;
      }
    }
  `,
})
export class TopLoader {
  protected readonly loading = inject(LoadingStore);
}
