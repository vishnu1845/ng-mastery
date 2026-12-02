import { Component, effect, input, signal } from '@angular/core';

/** The ng-* classes Angular has put on an element right now, read with a MutationObserver. */
@Component({
  selector: 'app-class-list',
  template: `<code class="classes mono">{{ classes() || '(none)' }}</code>`,
  styles: `
    .classes {
      font-size: var(--fs-xs);
      overflow-wrap: anywhere;
    }
  `,
})
export class ClassList {
  readonly of = input.required<HTMLElement>();
  protected readonly classes = signal('');

  constructor() {
    effect((onCleanup) => {
      const element = this.of();
      const read = () =>
        this.classes.set(
          (element.getAttribute('class') ?? '')
            .split(/\s+/)
            .filter((name) => name.startsWith('ng-'))
            .join(' '),
        );
      read();
      if (typeof MutationObserver === 'undefined') return; // server rendering
      const observer = new MutationObserver(read);
      observer.observe(element, { attributes: true, attributeFilter: ['class'] });
      onCleanup(() => observer.disconnect());
    });
  }
}
