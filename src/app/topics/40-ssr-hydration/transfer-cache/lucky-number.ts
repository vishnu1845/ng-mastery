import { isPlatformServer } from '@angular/common';
import { Component, inject, makeStateKey, PLATFORM_ID, TransferState } from '@angular/core';

const LUCKY = makeStateKey<number>('lucky');

/** A value made on the server and handed to the browser by hand, with TransferState. */
@Component({
  selector: 'app-lucky-number',
  template: `<p class="page-box line">
    Lucky number: <strong data-testid="lucky">{{ lucky }}</strong>
  </p>`,
  styleUrl: '../_shared/ssr-lesson.scss',
})
export class LuckyNumber {
  protected readonly lucky: number;

  constructor() {
    const state = inject(TransferState);
    if (isPlatformServer(inject(PLATFORM_ID))) {
      // SERVER: make the value and put it in the page (<script id="ng-state">)
      this.lucky = Math.floor(Math.random() * 1000);
      state.set(LUCKY, this.lucky);
    } else {
      // BROWSER: read it back, or make one if the page never came from the server
      this.lucky = state.get(LUCKY, Math.floor(Math.random() * 1000));
    }
  }
}
