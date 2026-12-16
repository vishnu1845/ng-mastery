import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Route, Router } from '@angular/router';
import { TOPICS } from '@topics/topic-registry';

/** One top-level folder of src/app and what lives there. */
interface Folder {
  path: string;
  holds: string;
  rule: string;
}

const FOLDERS: Folder[] = [
  {
    path: 'core/',
    holds: 'App-wide services and models: theme, progress, SEO, the mock API',
    rule: 'One instance for the whole app (root services). Never imports from a feature.',
  },
  {
    path: 'layout/',
    holds: 'The frame around every page: shell, sidebar, top bar, command palette',
    rule: 'Loaded with the app. Knows the topics only through the registry.',
  },
  {
    path: 'shared/',
    holds: 'Reusable UI and helpers: markdown, code blocks, form errors',
    rule: 'No state, no feature knowledge. Anything may import it.',
  },
  {
    path: 'pages/',
    holds: 'Home, glossary, errors, about, 404',
    rule: 'One lazy route each.',
  },
  {
    path: 'topics/NN-slug/',
    holds: 'One folder per topic: its lessons, demos, notes and _shared helpers',
    rule: "A feature folder: lazy, and no topic imports another topic's demo code.",
  },
];

/** A map of this very app: its folders, plus numbers read from the running router. */
@Component({
  selector: 'app-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="folders">
      @for (folder of folders; track folder.path) {
        <li>
          <button
            type="button"
            [attr.aria-pressed]="picked() === folder.path"
            (click)="picked.set(folder.path)"
          >
            <code>src/app/{{ folder.path }}</code>
          </button>
        </li>
      }
    </ul>
    @if (current(); as folder) {
      <p class="line" data-testid="folder">
        <strong>{{ folder.holds }}.</strong> {{ folder.rule }}
      </p>
    }
    <p class="line muted" data-testid="routes">
      The running router: {{ routes().lazy }} lazy pages, {{ routes().topics }} topic routes ({{
        routes().done
      }}
      of {{ routes().all }} topics have lessons).
    </p>
  `,
  styles: `
    .folders {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1);
      margin: 0 0 var(--space-2);
      padding: 0;
      list-style: none;
    }

    button[aria-pressed='true'] {
      border-color: var(--accent);
    }
  `,
})
export class AppMap {
  private readonly router = inject(Router);
  protected readonly folders = FOLDERS;
  readonly picked = signal(FOLDERS[0].path);
  protected readonly current = computed(() => FOLDERS.find((f) => f.path === this.picked()));

  /** Counted from the real route config: the shell's children. */
  protected readonly routes = computed(() => {
    const children: Route[] = this.router.config[0]?.children ?? [];
    return {
      lazy: children.filter((route) => route.loadComponent && !route.loadChildren).length,
      topics: children.filter((route) => route.loadChildren).length,
      done: TOPICS.filter((topic) => topic.lessons.length > 0).length,
      all: TOPICS.length,
    };
  });
}
