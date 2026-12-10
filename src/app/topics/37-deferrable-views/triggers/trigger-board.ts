import { Component, signal } from '@angular/core';
import { LoadedNote } from './loaded-note';

/** One deferred block per trigger. Each one loads when its own trigger fires. */
@Component({
  selector: 'app-trigger-board',
  imports: [LoadedNote],
  template: `
    <div class="sides">
      <div class="side" data-testid="idle">
        <h4 class="side-title">on idle (the default)</h4>
        @defer (on idle) {
          <app-loaded-note by="on idle" />
        } @placeholder {
          <p class="state" data-state="placeholder">Waits until the browser is idle</p>
        }
      </div>

      <div class="side" data-testid="immediate">
        <h4 class="side-title">on immediate</h4>
        @defer (on immediate) {
          <app-loaded-note by="on immediate" />
        } @placeholder {
          <p class="state" data-state="placeholder">Starts loading right away</p>
        }
      </div>

      <div class="side" data-testid="timer">
        <h4 class="side-title">on timer(5s)</h4>
        @defer (on timer(5s)) {
          <app-loaded-note by="on timer(5s)" />
        } @placeholder {
          <p class="state" data-state="placeholder">Loads 5 s after it appeared</p>
        }
      </div>

      <div class="side" data-testid="interaction">
        <h4 class="side-title">on interaction</h4>
        @defer (on interaction) {
          <app-loaded-note by="on interaction" />
        } @placeholder {
          <button type="button" class="state" data-state="placeholder">
            Click me or press a key
          </button>
        }
      </div>

      <div class="side" data-testid="hover">
        <h4 class="side-title">on hover</h4>
        @defer (on hover) {
          <app-loaded-note by="on hover" />
        } @placeholder {
          <button type="button" class="state" data-state="placeholder">
            Hover me, or Tab to me
          </button>
        }
      </div>

      <div class="side" data-testid="when">
        <h4 class="side-title">when agreed()</h4>
        <label class="toggle">
          <input type="checkbox" [checked]="agreed()" (change)="agreed.set(!agreed())" />
          I agree to the terms
        </label>
        @defer (when agreed()) {
          <app-loaded-note by="when agreed()" />
        } @placeholder {
          <p class="state" data-state="placeholder">Loads once the box is ticked</p>
        }
      </div>

      <div class="side" data-testid="either">
        <h4 class="side-title">on interaction(more); on timer(15s)</h4>
        <button #more type="button" class="btn">Load the next block now</button>
        @defer (on interaction(more); on timer(15s)) {
          <app-loaded-note by="the button or the 15 s timer" />
        } @placeholder {
          <p class="state" data-state="placeholder">
            The button above, or 15 s: whichever comes first
          </p>
        }
      </div>
    </div>
  `,
  styleUrl: '../_shared/defer-lesson.scss',
})
export class TriggerBoard {
  protected readonly agreed = signal(false);
}
