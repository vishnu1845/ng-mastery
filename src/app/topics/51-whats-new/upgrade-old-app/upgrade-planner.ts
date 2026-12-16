import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RELEASES } from '../../01-introduction/release-cycle/releases';

/** The version this site runs. */
const TARGET = 22;

/** What usually needs a hand at each step (the migrations do the rest). */
const CHECK: Record<number, string> = {
  13: 'View Engine is gone: old libraries must be Ivy builds',
  14: 'Typed forms: the migration writes UntypedFormControl, type them later',
  15: 'Standalone APIs are stable; the new directive composition API',
  16: 'Node 14 dropped; signals arrive as a preview',
  17: 'New control flow is opt-in: run the control-flow migration when ready',
  18: 'Zone.js is still needed; @let and zoneless are only previews',
  19: 'Components are standalone by default: the migration adds standalone: false',
  20: '*ngIf / *ngFor are deprecated; new file names for new files only',
  21: 'Zoneless by default: an app that needs Zone.js calls provideZoneChangeDetection()',
  22: 'ChangeDetectionStrategy.Eager is added to every component; strictTemplates: false if unset',
};

/** Pick the version an app is on: the planner lists every `ng update`, one major at a time. */
@Component({
  selector: 'app-upgrade-planner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="pick">
      This app is on Angular
      <select data-testid="from" [value]="from()" (change)="from.set(+$any($event.target).value)">
        @for (version of versions; track version) {
          <option [value]="version">{{ version }}</option>
        }
      </select>
    </label>
    <p class="muted">{{ steps().length }} steps to Angular {{ target }}:</p>
    <ol class="steps" data-testid="steps">
      @for (step of steps(); track step.version) {
        <li>
          <code
            >ng update &#64;angular/core&#64;{{ step.version }} &#64;angular/cli&#64;{{
              step.version
            }}</code
          >
          <span class="muted">{{ step.check }}</span>
        </li>
      }
    </ol>
  `,
  styles: `
    .pick {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
      align-items: center;
    }

    .steps {
      margin: 0;
      padding-left: var(--space-4);
      overflow-wrap: anywhere;
    }

    .steps li {
      display: grid;
      gap: 2px;
      margin-bottom: var(--space-1);
    }
  `,
})
export class UpgradePlanner {
  protected readonly target = TARGET;
  protected readonly versions = Array.from({ length: TARGET - 12 }, (_, i) => 12 + i);
  readonly from = signal(16);

  protected readonly steps = computed(() =>
    Array.from({ length: TARGET - this.from() }, (_, i) => this.from() + 1 + i).map((version) => ({
      version,
      check:
        CHECK[version] ?? RELEASES.find((release) => release.version === version)?.highlights ?? '',
    })),
  );
}
