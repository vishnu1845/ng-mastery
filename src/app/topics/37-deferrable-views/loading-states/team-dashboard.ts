import { Component } from '@angular/core';
import { StateTimeline } from '../_shared/state-timeline';
import { TeamInbox } from './team-inbox';
import { TeamRoster } from './team-roster';

/** Two deferred panels: a slow chunk (1.5 s) and one that fails. Every state is timed. */
@Component({
  selector: 'app-team-dashboard',
  imports: [StateTimeline, TeamInbox, TeamRoster],
  template: `
    <div class="sides">
      <app-state-timeline class="side" data-testid="roster">
        <h4 class="side-title">Team (a 1.5 s chunk)</h4>
        @defer (on interaction) {
          <app-team-roster />
        } @placeholder (minimum 500ms) {
          <button type="button" class="state" data-state="placeholder">Show the team</button>
        } @loading (after 200ms; minimum 1s) {
          <p class="state state-loading" data-state="loading">Loading the team…</p>
        } @error {
          <p class="state state-error" data-state="error">Couldn't load the team.</p>
        }
      </app-state-timeline>

      <app-state-timeline class="side" data-testid="inbox">
        <h4 class="side-title">Inbox (a chunk that fails)</h4>
        @defer (on interaction) {
          <app-team-inbox />
        } @placeholder {
          <button type="button" class="state" data-state="placeholder">Show the inbox</button>
        } @loading {
          <p class="state state-loading" data-state="loading">Loading the inbox…</p>
        } @error {
          <p class="state state-error" data-state="error">
            Couldn't load the inbox. Reload the page.
          </p>
        }
      </app-state-timeline>
    </div>
  `,
  styleUrl: '../_shared/defer-lesson.scss',
})
export class TeamDashboard {}
