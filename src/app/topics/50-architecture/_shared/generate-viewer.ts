import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { loadSchematics, SchematicsFacts } from './schematics';

/** Pick an `ng generate` command, then a file, and see what the installed CLI really wrote. */
@Component({
  selector: 'app-generate-viewer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (facts(); as facts) {
      <p class="line muted">Angular CLI {{ facts.version }}, run during this site's build:</p>
      @if (commands().length > 1) {
        <div class="buttons" role="group" aria-label="Command">
          @for (id of commands(); track id) {
            <button type="button" [attr.aria-pressed]="picked() === id" (click)="picked.set(id)">
              <code>{{ facts.commands[id].command }}</code>
            </button>
          }
        </div>
      } @else {
        <p class="line">
          <code>{{ facts.commands[picked()].command }}</code>
        </p>
      }
      <div class="buttons files" role="group" aria-label="File" data-testid="files">
        @for (file of files(); track file.path) {
          <button
            type="button"
            [attr.aria-pressed]="file.path === shown()"
            [disabled]="file.content === null"
            (click)="shown.set(file.path)"
          >
            {{ file.name }}
          </button>
        }
      </div>
      <pre class="code" data-testid="file"><code>{{ content() }}</code></pre>
    } @else {
      <p class="line muted">Loading the generator output…</p>
    }
  `,
  styles: `
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1);
    }

    .files {
      margin: var(--space-2) 0;
      font-size: var(--fs-sm);
    }

    /* long commands wrap on a phone */
    .buttons button {
      max-width: 100%;
      overflow-wrap: anywhere;
      text-align: start;
    }

    button[aria-pressed='true'] {
      border-color: var(--accent);
    }

    .code {
      overflow-x: auto;
      padding: var(--space-2);
      border-radius: var(--radius-sm);
      background: var(--raised);
      font-size: var(--fs-sm);
    }
  `,
})
export class GenerateViewer {
  /** The commands to offer (ids from schematics.json). */
  readonly commands = input(['component']);
  /** The file shown first: the end of its path. */
  readonly start = input('');

  readonly facts = signal<SchematicsFacts | undefined>(undefined);
  readonly picked = linkedSignal(() => this.commands()[0]);

  protected readonly files = computed(() =>
    Object.entries(this.facts()?.commands[this.picked()].files ?? {}).map(([path, content]) => ({
      path,
      content,
      name: path.replace(/^\/projects\/(shop\/src\/app\/)?/, ''),
    })),
  );

  /** The file on screen: the start file, else the first .ts that isn't a test. */
  protected readonly shown = linkedSignal(() => {
    const paths = this.files().map((file) => file.path);
    return (
      paths.find((path) => this.start() && path.endsWith(this.start())) ??
      paths.find((path) => path.endsWith('.ts') && !path.endsWith('.spec.ts')) ??
      ''
    );
  });

  protected readonly content = computed(
    () => this.files().find((file) => file.path === this.shown())?.content ?? '',
  );

  constructor() {
    afterNextRender(() => void loadSchematics().then((facts) => this.facts.set(facts)));
  }
}
