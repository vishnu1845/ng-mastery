import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

/** A browser frame around the lesson's small app: Back, Forward and the real address bar. */
@Component({
  selector: 'app-mini-browser',
  template: `
    <div class="bar">
      <button type="button" class="btn-ghost nav" aria-label="Back" (click)="location.back()">
        ←
      </button>
      <button type="button" class="btn-ghost nav" aria-label="Forward" (click)="location.forward()">
        →
      </button>
      <code class="url" aria-label="Address" aria-live="polite">{{ url() }}</code>
    </div>
    <div class="view">
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      display: grid;
      overflow: hidden;
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
    }
    .bar {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      padding: var(--space-2);
      border-bottom: 1px solid var(--border);
      background: var(--code-bg);
    }
    .nav {
      padding: var(--space-1) var(--space-2);
    }
    .url {
      flex: 1;
      min-width: 0;
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
      background: var(--surface);
      font-size: var(--fs-xs);
      overflow-wrap: anywhere;
    }
    .view {
      display: grid;
      gap: var(--space-3);
      padding: var(--space-3);
      min-height: 8rem;
    }
  `,
})
export class MiniBrowser {
  protected readonly location = inject(Location);
  private readonly router = inject(Router);

  // THE BROWSER'S ADDRESS (not router.url, which skipLocationChange does not show)
  protected readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.location.path(true)),
    ),
    { initialValue: this.location.path(true) },
  );
}
