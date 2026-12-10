import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';
import { StateTimeline } from '../_shared/state-timeline';
import { ReportPreview } from './report-preview';

/** The same slow chunk (1.2 s), loaded by a lazy route and by a @defer block. */
@Component({
  selector: 'app-report-side-by-side',
  imports: [MiniBrowser, ReportPreview, RouterLink, RouterOutlet, StateTimeline],
  template: `
    <div class="sides">
      <div class="side" data-testid="route">
        <h4 class="side-title">A lazy route: loadComponent</h4>
        <app-mini-browser>
          <nav aria-label="Demo app">
            <ul class="links">
              <li><a routerLink=".">Home</a></li>
              <li><a routerLink="report">Report</a></li>
            </ul>
          </nav>
          <router-outlet />
        </app-mini-browser>
        <p class="line" data-testid="router">
          Router: {{ navigating() ? 'downloading the next page…' : 'idle' }}
        </p>
      </div>

      <app-state-timeline class="side" data-testid="defer">
        <h4 class="side-title">A block: &#64;defer</h4>
        @defer (on interaction) {
          <app-report-preview />
        } @placeholder {
          <button type="button" class="state" data-state="placeholder">Show the report</button>
        } @loading {
          <p class="state state-loading" data-state="loading">Loading the report…</p>
        }
      </app-state-timeline>
    </div>
  `,
  styleUrls: ['../../28-routing-basics/_shared/routing.scss', '../_shared/defer-lesson.scss'],
})
export class ReportSideBySide {
  private readonly router = inject(Router);
  protected readonly navigating = computed(() => this.router.currentNavigation() !== null);
}
