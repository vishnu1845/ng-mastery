import { Component } from '@angular/core';
import { TeamCalendar } from './team-calendar';
import { TeamChat } from './team-chat';
import { TeamFiles } from './team-files';
import { TeamInbox } from './team-inbox';
import { TeamNotes } from './team-notes';
import { TeamStats } from './team-stats';

// SMALL HOSTS for the measured cases, one deferred component each (a chunk loads only once)

/** @loading with no options: shown for as long as the chunk takes (400 ms). */
@Component({
  selector: 'app-plain-loading',
  imports: [TeamStats],
  template: `
    @defer (on immediate) {
      <app-team-stats />
    } @placeholder {
      <p data-state="placeholder">Stats</p>
    } @loading {
      <p data-state="loading">Loading…</p>
    }
  `,
})
export class PlainLoading {}

/** @loading (after 500ms), but the chunk takes 50 ms. */
@Component({
  selector: 'app-late-loading',
  imports: [TeamChat],
  template: `
    @defer (on immediate) {
      <app-team-chat />
    } @loading (after 500ms) {
      <p data-state="loading">Loading…</p>
    }
  `,
})
export class LateLoading {}

/** @loading (after 100ms; minimum 1s), and the chunk takes 300 ms. */
@Component({
  selector: 'app-steady-loading',
  imports: [TeamCalendar],
  template: `
    @defer (on immediate) {
      <app-team-calendar />
    } @loading (after 100ms; minimum 1s) {
      <p data-state="loading">Loading…</p>
    }
  `,
})
export class SteadyLoading {}

/** @placeholder (minimum 1s), and a fast chunk. */
@Component({
  selector: 'app-steady-placeholder',
  imports: [TeamFiles],
  template: `
    @defer (on immediate) {
      <app-team-files />
    } @placeholder (minimum 1s) {
      <p data-state="placeholder">Files</p>
    }
  `,
})
export class SteadyPlaceholder {}

/** A chunk that fails, with an @error block. */
@Component({
  selector: 'app-with-error',
  imports: [TeamInbox],
  template: `
    @defer (on immediate) {
      <app-team-inbox />
    } @loading {
      <p data-state="loading">Loading…</p>
    } @error {
      <p data-state="error">Couldn't load the inbox.</p>
    }
  `,
})
export class WithError {}

/** The same failing chunk, with no @error block. */
@Component({
  selector: 'app-without-error',
  imports: [TeamInbox],
  template: `
    @defer (on immediate) {
      <app-team-inbox />
    } @loading {
      <p data-state="loading">Loading…</p>
    }
  `,
})
export class WithoutError {}

/** A third failing block, mounted twice in one case: is the download tried again? */
@Component({
  selector: 'app-retry-error',
  imports: [TeamNotes],
  template: `
    @defer (on immediate) {
      <app-team-notes />
    } @loading {
      <p data-state="loading">Loading…</p>
    } @error {
      <p data-state="error">Couldn't load the notes.</p>
    }
  `,
})
export class RetryError {}
