import { Component } from '@angular/core';
import { markLoaded } from './loaded';

markLoaded('plain-box');

/** Content of a plain @defer block (no hydrate trigger): the server renders its placeholder. */
@Component({
  selector: 'app-plain-box',
  template: `<p class="line" data-box="plain @defer">Plain &#64;defer content</p>`,
})
export class PlainBox {}
