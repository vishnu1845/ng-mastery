import { afterNextRender, Component, DestroyRef, inject, input } from '@angular/core';
import { LaneSpec, MarbleDiagram, MarbleRun } from './marbles';

/**
 * A Play button and a marble diagram. `lanes` is a function, so every play gets
 * fresh Observables. Plays once by itself when the page opens.
 */
@Component({
  imports: [MarbleDiagram],
  selector: 'app-marble-player',
  template: `
    <div class="bar">
      <button type="button" class="play" [disabled]="run.running()" (click)="play()">
        {{ run.running() ? 'Playing…' : run.runId() ? 'Play again' : 'Play' }}
      </button>
      @if (run.running() && stoppable()) {
        <button type="button" class="mono" (click)="run.stop()">unsubscribe()</button>
      }
      <ng-content />
    </div>
    <app-marble-diagram [run]="run" [span]="span()" />
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--space-3);
      min-width: 0;
    }

    .bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-2) var(--space-3);
    }
  `,
})
export class MarblePlayer {
  readonly lanes = input.required<() => LaneSpec[]>();
  readonly span = input(3000);
  /** Shows an unsubscribe() button while playing, for lanes that never complete. */
  readonly stoppable = input(false);
  readonly autoplay = input(true);

  protected readonly run = new MarbleRun();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.run.stop());
    // Browser only: the server-rendered page shows an empty diagram
    afterNextRender(() => {
      if (this.autoplay()) this.play();
    });
  }

  play(): void {
    this.run.play(this.lanes()());
  }
}
