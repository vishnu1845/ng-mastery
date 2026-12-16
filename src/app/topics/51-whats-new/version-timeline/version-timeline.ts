import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RELEASES } from '../../01-introduction/release-cycle/releases';
import { loadWhatsNew, status, WhatsNewFacts } from '../_shared/whatsnew';

/** "2023-05" → "May 2023". */
const month = (yyyyMm: string) =>
  new Date(`${yyyyMm}-01T00:00:00Z`).toLocaleDateString('en', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

/** One button per major version: what it brought, its support window, and what its docs say. */
@Component({
  selector: 'app-version-timeline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="versions" role="group" aria-label="Angular version">
      @for (release of releases; track release.version) {
        <button
          type="button"
          [attr.aria-pressed]="picked() === release.version"
          (click)="picked.set(release.version)"
        >
          v{{ release.version }}
        </button>
      }
    </div>
    @if (release(); as release) {
      <div class="card" data-testid="version">
        <h4>Angular {{ release.version }} · {{ released() }}</h4>
        <p>{{ release.highlights }}</p>
        <p class="muted">
          Support ends {{ ltsEnds() }}:
          <strong [class.good]="supported()" [class.bad]="!supported()">
            {{ supported() ? 'still supported today' : 'out of support today' }}
          </strong>
        </p>
        @if (tagged().length) {
          <p class="muted">The installed docs say:</p>
          <ul data-testid="tagged">
            @for (api of tagged(); track api.name) {
              <li>
                <code>{{ api.name }}</code>
                {{ api.status }}
              </li>
            }
          </ul>
        }
      </div>
    }
  `,
  styles: `
    .versions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1);
    }

    button[aria-pressed='true'] {
      border-color: var(--accent);
    }

    .card {
      margin-top: var(--space-2);
      overflow-wrap: anywhere;
    }

    h4 {
      margin: 0 0 var(--space-1);
    }

    ul {
      margin: 0;
      padding-left: var(--space-4);
    }

    .good {
      color: var(--success);
    }

    .bad {
      color: var(--danger);
    }
  `,
})
export class VersionTimeline {
  protected readonly releases = RELEASES;
  protected readonly picked = signal(22);
  private readonly facts = signal<WhatsNewFacts | undefined>(undefined);

  protected readonly release = computed(() =>
    this.releases.find((release) => release.version === this.picked()),
  );
  protected readonly released = computed(() => month(this.release()!.released));
  protected readonly ltsEnds = computed(() => month(this.release()!.ltsEnds));
  protected readonly supported = computed(
    () => new Date().toISOString().slice(0, 7) <= this.release()!.ltsEnds,
  );

  /** The symbols whose docs name this major: "stable since 20.0", "deprecated since 20.0". */
  protected readonly tagged = computed(() =>
    Object.entries(this.facts()?.api ?? {})
      .filter(([, tags]) => tags.some((tag) => tag.version?.split('.')[0] === `${this.picked()}`))
      .map(([key, tags]) => ({ name: key.split(':')[1], status: status(tags) })),
  );

  constructor() {
    afterNextRender(() => void loadWhatsNew().then((facts) => this.facts.set(facts)));
  }
}
