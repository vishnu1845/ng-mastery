import { Component, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { PageLog } from '../../28-routing-basics/_shared/page-log';

/** Reads the same :id four ways. Only some of them follow the URL. */
@Component({
  selector: 'app-user-profile',
  template: `
    <p class="muted page-instance">UserProfile instance #{{ instance }}</p>
    <table class="ways">
      <tbody>
        <tr>
          <th scope="row"><code>route.snapshot</code> copied in the constructor</th>
          <td class="from-snapshot">{{ copied }}</td>
        </tr>
        <tr>
          <th scope="row"><code>route.paramMap</code> Observable → <code>toSignal()</code></th>
          <td class="from-observable">{{ fromObservable() }}</td>
        </tr>
        <tr>
          <th scope="row"><code>input()</code> (withComponentInputBinding)</th>
          <td class="from-input">{{ id() }}</td>
        </tr>
        <tr>
          <th scope="row"><code>route.snapshot</code> read on click</th>
          <td class="from-click">
            {{ readNow() }}
            <button type="button" class="btn-ghost read-now" (click)="read()">Read now</button>
          </td>
        </tr>
      </tbody>
    </table>
  `,
  styles: `
    .ways {
      width: 100%;
      border-collapse: collapse;
      font-size: var(--fs-sm);
    }
    th,
    td {
      padding: var(--space-1) var(--space-2);
      border-bottom: 1px solid var(--border);
      text-align: left;
      font-weight: normal;
    }
    td {
      font-family: var(--font-mono);
      font-weight: 600;
    }
  `,
})
export class UserProfile {
  private readonly route = inject(ActivatedRoute);
  protected readonly instance = inject(PageLog).add('created', 'UserProfile');

  // 1. A SNAPSHOT COPY: read once, never again
  protected readonly copied = this.route.snapshot.paramMap.get('id');

  // 2. THE OBSERVABLE: emits on every change of :id
  protected readonly fromObservable = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id'))),
  );

  // 3. AN INPUT: set by the router on every change
  readonly id = input<string>();

  // 4. route.snapshot read later: the router replaces it on every navigation
  protected readonly readNow = signal('–');
  protected read(): void {
    this.readNow.set(this.route.snapshot.paramMap.get('id') ?? 'null');
  }
}
