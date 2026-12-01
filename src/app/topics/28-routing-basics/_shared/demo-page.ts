import { Component, DestroyRef, inject, input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PageLog } from './page-log';

/**
 * One page of the small app inside a lesson. Its name comes from the route's data:
 *   { path: 'products', component: DemoPage, data: { page: 'Products' } }
 */
@Component({
  selector: 'app-demo-page',
  template: `
    <h4 class="page-name">{{ name }}{{ id() ? ' ' + id() : '' }}</h4>
    <p class="muted page-instance">instance #{{ instance }}</p>
  `,
  styles: `
    :host {
      display: block;
    }
    .page-name {
      margin: 0;
      font-size: var(--fs-base);
    }
    .page-instance {
      margin: 0;
      font-size: var(--fs-xs);
    }
  `,
})
export class DemoPage {
  private readonly log = inject(PageLog);

  // A ROUTE PARAM, bound as an input (withComponentInputBinding)
  readonly id = input<string>();

  protected readonly name: string = inject(ActivatedRoute).snapshot.data['page'] ?? 'Page';
  protected readonly instance = this.log.add('created', this.name);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.log.add('destroyed', this.name));
  }
}
