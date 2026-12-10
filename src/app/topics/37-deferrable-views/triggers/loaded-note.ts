import { Component, input } from '@angular/core';

/** What a deferred block shows: which trigger loaded it, and when. */
@Component({
  selector: 'app-loaded-note',
  host: { 'data-state': 'content' },
  template: `<p class="state">Loaded {{ by() }}, {{ at }} ms after the page opened</p>`,
})
export class LoadedNote {
  readonly by = input('');
  protected readonly at = Math.round(performance.now());
}
