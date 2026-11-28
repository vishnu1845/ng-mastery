import { Component, Directive, inject, InjectionToken } from '@angular/core';

export const COLOR = new InjectionToken<string>('COLOR');

/** "'child'" for a value, "null" for nothing. */
const show = (value: string | null) => (value === null ? 'null' : `'${value}'`);

interface Line {
  call: string;
  result: string;
}

// IN THE CHILD'S VIEW: a directive on an element of the child's template
@Directive({ selector: '[appViewReader]', exportAs: 'viewReader' })
export class ViewReader {
  readonly lines: Line[] = [
    { call: 'inject(COLOR)', result: show(inject(COLOR, { optional: true })) },
    {
      call: 'inject(COLOR, { self: true, optional: true })',
      result: show(inject(COLOR, { self: true, optional: true })),
    },
    {
      call: 'inject(COLOR, { host: true, optional: true })',
      result: show(inject(COLOR, { host: true, optional: true })),
    },
  ];
}

// THE CHILD ITSELF: the same template for all three ways of declaring COLOR
const CHILD_TEMPLATE = `
  <p class="who">The child component asks:</p>
  @for (line of lines; track line.call) {
    <p class="line"><code>{{ line.call }}</code> → <strong class="mono">{{ line.result }}</strong></p>
  }
  <div appViewReader #reader="viewReader" class="view">
    <p class="who">A directive in the child's template asks:</p>
    @for (line of reader.lines; track line.call) {
      <p class="line"><code>{{ line.call }}</code> → <strong class="mono">{{ line.result }}</strong></p>
    }
  </div>
`;

const CHILD_STYLES = `
  :host {
    display: grid;
    gap: var(--space-2);
    padding: var(--space-3);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-md);
    font-size: var(--fs-sm);
    overflow-wrap: anywhere;
  }
  .who { margin: 0; color: var(--text-muted); font-size: var(--fs-xs); }
  .line { margin: 0; }
  strong { color: var(--accent); }
  .view {
    display: grid;
    gap: var(--space-2);
    margin-top: var(--space-2);
    padding: var(--space-3);
    border: 1px dashed var(--border-strong);
    border-radius: var(--radius-sm);
  }
`;

function childLines(): Line[] {
  return [
    { call: 'inject(COLOR)', result: show(inject(COLOR, { optional: true })) },
    {
      call: 'inject(COLOR, { self: true, optional: true })',
      result: show(inject(COLOR, { self: true, optional: true })),
    },
    { call: 'inject(COLOR, { skipSelf: true })', result: show(inject(COLOR, { skipSelf: true })) },
  ];
}

@Component({
  selector: 'app-child-providers',
  imports: [ViewReader],
  providers: [{ provide: COLOR, useValue: 'child' }],
  template: CHILD_TEMPLATE,
  styles: CHILD_STYLES,
})
export class ChildWithProviders {
  protected readonly lines = childLines();
}

@Component({
  selector: 'app-child-view-providers',
  imports: [ViewReader],
  viewProviders: [{ provide: COLOR, useValue: 'child view' }],
  template: CHILD_TEMPLATE,
  styles: CHILD_STYLES,
})
export class ChildWithViewProviders {
  protected readonly lines = childLines();
}

@Component({
  selector: 'app-child-plain',
  imports: [ViewReader],
  template: CHILD_TEMPLATE,
  styles: CHILD_STYLES,
})
export class ChildPlain {
  protected readonly lines = childLines();
}
