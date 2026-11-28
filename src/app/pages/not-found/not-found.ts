import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

/**
 * Shown for any URL the router can't match. It also teaches the error Angular would throw
 * if the app had no `**` route.
 */
@Component({
  imports: [RouterLink],
  selector: 'app-not-found',
  styles: `
    :host {
      display: grid;
      gap: var(--space-5);
      justify-items: start;
      max-width: 40rem;
      padding-top: var(--space-7);
    }

    .console {
      max-width: 100%;
      margin: 0;
      padding: var(--space-3) var(--space-4);
      border: 1px solid var(--border);
      border-left: 3px solid var(--danger);
      border-radius: var(--radius-sm);
      background: var(--code-bg);
      font-family: var(--font-mono);
      font-size: var(--fs-sm);
      overflow-wrap: anywhere;
      white-space: pre-wrap;
    }

    p {
      color: var(--text-muted);
      font-size: var(--fs-md);
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }
  `,
  template: `
    <pre class="console">NG04002: Cannot match any routes. URL Segment: '{{ segment() }}'</pre>
    <h1>This page doesn't exist</h1>
    <p>
      That is the error Angular's router throws when no route matches a URL. This app ends its
      routes with a <code>**</code> wildcard, so you get this page instead. The link may be old, or
      the lesson isn't live yet.
    </p>
    <div class="actions">
      <a class="btn btn-primary" routerLink="/">Open the syllabus</a>
      <a class="btn" routerLink="/errors">Angular errors</a>
    </div>
  `,
})
export default class NotFound {
  private readonly router = inject(Router);

  /** "/old/lesson?x=1" → "old/lesson", the way the router names the unmatched segment */
  protected readonly segment = computed(() => this.router.url.split(/[?#]/)[0].slice(1));
}
