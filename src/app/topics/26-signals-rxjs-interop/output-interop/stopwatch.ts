import { Component, output } from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { interval, map } from 'rxjs';

/** A child with two outputs: one made from an Observable, one plain. */
@Component({
  selector: 'app-stopwatch',
  template: `
    <div class="stopwatch">
      <span class="mono">running</span>
      <button type="button" (click)="lapNow()">Lap</button>
    </div>
  `,
  styles: `
    .stopwatch {
      display: flex;
      gap: var(--space-3);
      align-items: center;
      font-size: var(--fs-sm);
    }
  `,
})
export class Stopwatch {
  // AN OUTPUT FROM AN OBSERVABLE: every 500 ms, for as long as the component lives
  readonly tick = outputFromObservable(interval(500).pipe(map((n) => n + 1)));

  // A PLAIN OUTPUT
  readonly lap = output<number>();
  private laps = 0;

  protected lapNow(): void {
    this.lap.emit(++this.laps);
  }
}
