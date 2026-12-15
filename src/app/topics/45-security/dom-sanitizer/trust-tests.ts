import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** An iframe bound to whatever it is given: a plain string, or a value marked as trusted. */
@Component({
  selector: 'app-raw-frame',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (src() !== undefined) {
      <iframe [src]="src()" title="Frame"></iframe>
    }
  `,
})
export class RawFrame {
  readonly src = input<unknown>(undefined);
}

/** A link and an HTML box bound to whatever they are given. */
@Component({
  selector: 'app-raw-bindings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<a [href]="href()">link</a>
    <div [innerHTML]="html()"></div>`,
})
export class RawBindings {
  readonly href = input<unknown>('https://example.com');
  readonly html = input<unknown>('');
}
