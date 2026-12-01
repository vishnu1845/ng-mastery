import { Component } from '@angular/core';

/** Lazy page */
@Component({
  selector: 'app-lazy-page',
  template: `
    <h4 class="page-name">Lazy page</h4>
    <p class="muted">Downloaded the first time you opened it.</p>
  `,
})
export default class LazyPage {}
