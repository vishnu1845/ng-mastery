import { Component, input, numberAttribute } from '@angular/core';

/** Every input here is filled by the router, from the path, the query string or route data. */
@Component({
  selector: 'app-product-view',
  template: `
    <dl class="inputs mono">
      <dt>id (path, numberAttribute)</dt>
      <dd class="input-id">{{ show(id()) }}</dd>
      <dt>tab (query param)</dt>
      <dd class="input-tab">{{ show(tab()) }}</dd>
      <dt>heading (route data)</dt>
      <dd class="input-heading">{{ show(heading()) }}</dd>
      <dt>color (nobody sets it)</dt>
      <dd class="input-color">{{ show(color()) }}</dd>
    </dl>
  `,
  styles: `
    .inputs {
      display: grid;
      grid-template-columns: max-content 1fr;
      gap: var(--space-1) var(--space-3);
      margin: 0;
      font-size: var(--fs-sm);
    }
    dt {
      color: var(--text-muted);
    }
    dd {
      margin: 0;
      font-weight: 600;
    }
  `,
})
export class ProductView {
  readonly id = input(0, { transform: numberAttribute }); // :id
  readonly tab = input('details'); // ?tab=
  readonly heading = input<string>(); // data: { heading }
  readonly color = input('blue'); // not in the route at all

  protected show(value: unknown): string {
    return typeof value === 'string' ? `"${value}"` : String(value);
  }
}
