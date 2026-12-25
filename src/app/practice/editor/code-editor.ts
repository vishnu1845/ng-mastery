import {
  afterNextRender,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import {
  acceptCompletion,
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
} from '@codemirror/autocomplete';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { bracketMatching, indentOnInput, syntaxHighlighting } from '@codemirror/language';
import { setDiagnostics } from '@codemirror/lint';
import { EditorState, Prec } from '@codemirror/state';
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from '@codemirror/view';
import type { Problem } from '../_lab/lab-messages';
import { PracticeEngine } from '../engine/practice-engine';
import { angularTypeScript } from './angular-language';
import { angularSuggestions } from './suggestions';
import { editorTheme, highlightStyle } from './editor-theme';

/**
 * CodeMirror 6 in the site's colors. It is heavy, so it only loads inside an @defer block.
 * Ctrl/⌘ + Enter emits runRequested. Tab indents; Esc and then Tab leaves the editor, so nobody
 * who uses only a keyboard gets stuck.
 */
@Component({
  selector: 'app-code-editor',
  styles: `
    :host {
      display: block;
      min-width: 0;
      overflow: hidden;
    }
  `,
  template: '',
})
export class CodeEditor {
  /** Two-way: typing updates it, and setting it from outside replaces the text. */
  readonly value = model.required<string>();
  /** The name screen readers say. */
  readonly label = input.required<string>();
  /** Underlined in the code, with the compiler's message on hover. */
  readonly problems = input<readonly Problem[]>([]);
  readonly runRequested = output<void>();

  private readonly engine = inject(PracticeEngine);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private view: EditorView | undefined;

  constructor() {
    afterNextRender(() => this.create());
    inject(DestroyRef).onDestroy(() => this.view?.destroy());

    effect(() => {
      const code = this.value();
      const view = this.view;
      if (view && view.state.doc.toString() !== code) {
        view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code } });
      }
    });

    effect(() => this.showProblems(this.problems()));
  }

  /** Puts the cursor on a problem and scrolls to it. */
  goTo(position: number): void {
    const at = Math.min(position, this.view?.state.doc.length ?? 0);
    this.view?.dispatch({
      selection: { anchor: at },
      effects: EditorView.scrollIntoView(at, { y: 'center' }),
    });
    this.view?.focus();
  }

  private create(): void {
    this.view = new EditorView({
      parent: this.host.nativeElement,
      state: EditorState.create({
        doc: this.value(),
        extensions: [
          lineNumbers(),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          autocompletion({
            override: [
              angularSuggestions((source, position) => this.engine.suggest(source, position)),
            ],
          }),
          highlightActiveLine(),
          highlightActiveLineGutter(),
          angularTypeScript(),
          syntaxHighlighting(highlightStyle),
          editorTheme,
          EditorView.contentAttributes.of({
            'aria-label': this.label(),
            autocapitalize: 'off',
            autocorrect: 'off',
            spellcheck: 'false',
          }),
          Prec.highest(
            keymap.of([{ key: 'Mod-Enter', run: () => (this.runRequested.emit(), true) }]),
          ),
          keymap.of([
            { key: 'Tab', run: acceptCompletion },
            ...closeBracketsKeymap,
            ...completionKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            indentWithTab,
          ]),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) this.value.set(update.state.doc.toString());
          }),
        ],
      }),
    });
    this.showProblems(this.problems());
  }

  private showProblems(problems: readonly Problem[]): void {
    const view = this.view;
    if (!view) return;
    const end = view.state.doc.length;
    view.dispatch(
      setDiagnostics(
        view.state,
        problems.map(({ from, to, severity, code, message }) => ({
          from: Math.min(from, end),
          to: Math.min(Math.max(to, from + 1), end),
          severity,
          message: `${code}: ${message}`,
        })),
      ),
    );
  }
}
