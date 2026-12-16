import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  linkedSignal,
  signal,
} from '@angular/core';
import { loadWhatsNew, WhatsNewFacts } from '../_shared/whatsnew';

/** Pick an AI tool: the files `ng new --ai-config=<tool>` writes for it, and their text. */
@Component({
  selector: 'app-ai-config-viewer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="buttons" role="group" aria-label="AI tool">
      @for (tool of tools(); track tool) {
        <button type="button" [attr.aria-pressed]="tool === picked()" (click)="picked.set(tool)">
          {{ tool }}
        </button>
      }
    </div>
    <div class="buttons files" role="group" aria-label="File" data-testid="files">
      @for (file of files(); track file) {
        <button type="button" [attr.aria-pressed]="file === shown()" (click)="shown.set(file)">
          {{ file.slice(1) }}
        </button>
      }
    </div>
    <pre class="code" data-testid="file"><code>{{ content() }}</code></pre>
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

    button[aria-pressed='true'] {
      border-color: var(--accent);
    }

    .code {
      max-height: 22rem;
      overflow: auto;
      padding: var(--space-2);
      border-radius: var(--radius-sm);
      background: var(--raised);
      font-size: var(--fs-xs);
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }
  `,
})
export class AiConfigViewer {
  private readonly facts = signal<WhatsNewFacts | undefined>(undefined);

  protected readonly tools = computed(() =>
    Object.keys(this.facts()?.migrations.aiConfig.byTool ?? {}),
  );
  protected readonly picked = linkedSignal(() => this.tools()[0]);
  protected readonly files = computed(
    () => this.facts()?.migrations.aiConfig.byTool[this.picked()] ?? [],
  );
  /** The instructions file first, the MCP settings next. */
  protected readonly shown = linkedSignal(() => this.files()[0]);
  protected readonly content = computed(
    () => this.facts()?.migrations.aiConfig.files[this.shown()] ?? '',
  );

  constructor() {
    afterNextRender(() => void loadWhatsNew().then((facts) => this.facts.set(facts)));
  }
}
