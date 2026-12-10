import { Directive } from '@angular/core';

/** A directive used only inside a @defer block. */
@Directive({ selector: '[appGlow]', host: { style: 'font-weight: 700' } })
export class Glow {}
