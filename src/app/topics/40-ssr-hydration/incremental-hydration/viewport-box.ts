import { afterNextRender, Component, signal } from '@angular/core';
import { markLoaded } from './loaded';

markLoaded('viewport-box');

/** Far down the page: hydrated when it scrolls into view. */
@Component({
  selector: 'app-viewport-box',
  template: `<p class="line" data-box="hydrate on viewport">Hydrated: {{ hydrated() }}</p>`,
  host: { '[attr.data-hydrated]': 'hydrated()' },
})
export class ViewportBox {
  protected readonly hydrated = signal(false);

  constructor() {
    afterNextRender(() => this.hydrated.set(true));
  }
}
