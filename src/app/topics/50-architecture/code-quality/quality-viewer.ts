import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { loadQuality, QualityFacts } from '../_shared/schematics';

type Tool = 'typescript' | 'lint' | 'format';

/** One snippet at a time, and what each tool said about it during this site's build. */
@Component({
  selector: 'app-quality-viewer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (facts(); as facts) {
      <div class="buttons" role="group" aria-label="Tool">
        @for (item of tools; track item.id) {
          <button type="button" [attr.aria-pressed]="tool() === item.id" (click)="pick(item.id)">
            {{ item.label }}
          </button>
        }
      </div>
      <div class="buttons" role="group" aria-label="Snippet">
        @for (id of ids(); track id) {
          <button type="button" [attr.aria-pressed]="snippet() === id" (click)="snippet.set(id)">
            {{ id }}
          </button>
        }
      </div>
      <pre class="code" data-testid="snippet"><code>{{ code() }}</code></pre>
      <ul class="said" data-testid="said">
        @for (line of said(); track $index) {
          <li>{{ line }}</li>
        } @empty {
          <li>No complaints.</li>
        }
      </ul>
    } @else {
      <p class="line muted">Loading what the tools said…</p>
    }
  `,
  styles: `
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1);
      margin-bottom: var(--space-2);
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

    .said {
      overflow-wrap: anywhere;
    }
  `,
})
export class QualityViewer {
  protected readonly tools: { id: Tool; label: string }[] = [
    { id: 'typescript', label: 'TypeScript' },
    { id: 'lint', label: 'ESLint' },
    { id: 'format', label: 'Prettier' },
  ];
  readonly facts = signal<QualityFacts | undefined>(undefined);
  readonly tool = signal<Tool>('typescript');
  readonly snippet = signal('implicit-any');

  protected readonly ids = computed(() => Object.keys(this.facts()?.[this.tool()].snippets ?? {}));

  protected readonly code = computed(() => {
    const facts = this.facts();
    if (!facts) return '';
    return (
      (facts[this.tool()].snippets as Record<string, { code: string }>)[this.snippet()]?.code ?? ''
    );
  });

  /** What the picked tool said, one line each. */
  protected readonly said = computed(() => {
    const facts = this.facts();
    if (!facts) return [];
    const id = this.snippet();
    switch (this.tool()) {
      case 'typescript': {
        const result = facts.typescript.snippets[id];
        if (!result) return [];
        const list = (errors: string[]) => (errors.length ? errors.join(' ') : 'no errors');
        return [
          `"strict": false → ${list(result.strictOff)}`,
          `TypeScript ${facts.typescript.version} defaults → ${list(result.defaults)}`,
          `ng new's tsconfig → ${list(result.ngNew)}`,
        ];
      }
      case 'lint':
        return (facts.lint.snippets[id]?.messages ?? []).map(
          (message) =>
            `line ${message.line} ${message.severity} ${message.rule}: ${message.message}`,
        );
      case 'format': {
        const result = facts.format.snippets[id];
        return result
          ? [result.output, `formatting it again changes nothing: ${result.stable}`]
          : [];
      }
    }
  });

  protected pick(tool: Tool): void {
    this.tool.set(tool);
    this.snippet.set(Object.keys(this.facts()![tool].snippets)[0]);
  }

  constructor() {
    afterNextRender(() => void loadQuality().then((facts) => this.facts.set(facts)));
  }
}
