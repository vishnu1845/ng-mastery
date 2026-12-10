import { Component, signal } from '@angular/core';
import { LoadedNote } from './loaded-note';

// SMALL HOSTS for the measured cases: one trigger each

@Component({
  selector: 'app-idle-host',
  imports: [LoadedNote],
  template: `
    @defer (on idle) {
      <app-loaded-note />
    } @placeholder {
      <p data-state="placeholder">…</p>
    }
  `,
})
export class IdleHost {}

@Component({
  selector: 'app-immediate-host',
  imports: [LoadedNote],
  template: `
    @defer (on immediate) {
      <app-loaded-note />
    } @placeholder {
      <p data-state="placeholder">…</p>
    }
  `,
})
export class ImmediateHost {}

@Component({
  selector: 'app-timer-host',
  imports: [LoadedNote],
  template: `
    @defer (on timer(500ms)) {
      <app-loaded-note />
    } @placeholder {
      <p data-state="placeholder">…</p>
    }
  `,
})
export class TimerHost {}

@Component({
  selector: 'app-interaction-host',
  imports: [LoadedNote],
  template: `
    @defer (on interaction) {
      <app-loaded-note />
    } @placeholder {
      <button type="button" data-state="placeholder">Open</button>
    }
  `,
})
export class InteractionHost {}

@Component({
  selector: 'app-hover-host',
  imports: [LoadedNote],
  template: `
    @defer (on hover) {
      <app-loaded-note />
    } @placeholder {
      <button type="button" data-state="placeholder">Preview</button>
    }
  `,
})
export class HoverHost {}

@Component({
  selector: 'app-viewport-host',
  imports: [LoadedNote],
  template: `
    @defer (on viewport) {
      <app-loaded-note />
    } @placeholder {
      <p data-state="placeholder">…</p>
    }
  `,
})
export class ViewportHost {}

@Component({
  selector: 'app-margin-host',
  imports: [LoadedNote],
  template: `
    @defer (on viewport({ rootMargin: '400px' })) {
      <app-loaded-note />
    } @placeholder {
      <p data-state="placeholder">…</p>
    }
  `,
})
export class MarginHost {}

@Component({
  selector: 'app-when-host',
  imports: [LoadedNote],
  template: `
    @defer (when ready()) {
      <app-loaded-note />
    } @placeholder {
      <p data-state="placeholder">…</p>
    }
  `,
})
export class WhenHost {
  readonly ready = signal(false);
}

@Component({
  selector: 'app-either-host',
  imports: [LoadedNote],
  template: `
    @defer (on interaction; on timer(800ms)) {
      <app-loaded-note />
    } @placeholder {
      <button type="button" data-state="placeholder">Open</button>
    }
  `,
})
export class EitherHost {}

@Component({
  selector: 'app-outside-host',
  imports: [LoadedNote],
  template: `
    <button #opener type="button" class="opener">Open the details</button>
    @defer (on interaction(opener)) {
      <app-loaded-note />
    } @placeholder {
      <p data-state="placeholder">…</p>
    }
  `,
})
export class OutsideHost {}
