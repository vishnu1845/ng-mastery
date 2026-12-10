import { Component, input } from '@angular/core';

/** A component used only inside a @defer block, next to a pipe and a directive from other files. */
@Component({
  selector: 'app-deal-card',
  host: { 'data-state': 'content' },
  template: '<p class="state"><ng-content />{{ label() }}</p>',
})
export class DealCard {
  readonly label = input('');
}
