import { Directive, input } from '@angular/core';

/** Paints the background of its host. Test it through a small host component. */
@Directive({
  selector: '[appHighlight]',
  host: { '[style.backgroundColor]': 'appHighlight() || "yellow"' },
})
export class Highlight {
  readonly appHighlight = input('');
}
