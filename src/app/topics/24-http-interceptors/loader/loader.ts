import { HttpInterceptorFn } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { finalize } from 'rxjs';

/** ✅ Counts running requests: the spinner shows while at least one is running. */
@Injectable()
export class Loader {
  private readonly active = signal(0);
  readonly visible = computed(() => this.active() > 0);

  show(): void {
    this.active.update((count) => count + 1);
  }

  hide(): void {
    this.active.update((count) => count - 1);
  }
}

export const loaderInterceptor: HttpInterceptorFn = (req, next) => {
  const loader = inject(Loader);
  loader.show();
  // FINALIZE: success, error or cancel, the count always goes back down
  return next(req).pipe(finalize(() => loader.hide()));
};

/** ❌ One true/false flag: the first request to finish hides the spinner for everyone. */
@Injectable()
export class FlagLoader {
  readonly visible = signal(false);
}

export const flagLoaderInterceptor: HttpInterceptorFn = (req, next) => {
  const loader = inject(FlagLoader);
  loader.visible.set(true);
  return next(req).pipe(finalize(() => loader.visible.set(false)));
};
