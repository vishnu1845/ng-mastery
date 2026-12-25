import { afterNextRender, Component, effect, inject, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PracticeRun } from '@practice/engine/practice-run';
import { PracticeStore } from '@practice/practice-store';
import { Workbench } from '@practice/workbench/workbench';

const START = `import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: \`
    <h1>Hello, {{ name() }}!</h1>
    <label>
      Your name
      <input [value]="name()" (input)="name.set($event.target.value)" />
    </label>
    <p>{{ letters() }} letters</p>
  \`,
})
export class App {
  protected readonly name = signal('Naruto');
  protected readonly letters = computed(() => this.name().length);
}
`;

/** An empty desk: any Angular code, no task. The code is saved in this browser. */
@Component({
  imports: [RouterLink, Workbench],
  providers: [PracticeRun],
  selector: 'app-playground',
  styles: `
    :host {
      display: grid;
      gap: var(--space-5);
    }

    .intro {
      display: grid;
      gap: var(--space-2);
      max-width: 48rem;
      color: var(--text-muted);
    }

    h1 {
      color: var(--text);
      font-size: var(--fs-xl);
    }
  `,
  template: `
    <header class="intro">
      <h1>Playground</h1>
      <p>
        Try any Angular idea here. The real compiler checks your code, and the main component is
        always <code>export class App</code>. Want a task instead?
        <a routerLink="/practice">Pick a challenge</a>.
      </p>
    </header>
    <app-workbench label="Playground code" (resetRequested)="state.code.set(start)" />
  `,
})
export default class Playground {
  private readonly store = inject(PracticeStore);
  protected readonly state = inject(PracticeRun);
  protected readonly start = START;

  constructor() {
    const inBrowser = signal(false);
    this.state.code.set(START);
    afterNextRender(() => {
      this.state.code.set(this.store.draft('playground') ?? START);
      inBrowser.set(true);
    });
    effect(() => {
      const code = this.state.code();
      if (untracked(inBrowser)) this.store.saveDraft('playground', code === START ? '' : code);
    });
  }
}
