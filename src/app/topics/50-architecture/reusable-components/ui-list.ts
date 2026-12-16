import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, TemplateRef } from '@angular/core';

/** The context each row template gets: `let-item` and `let-i="index"`. */
export interface RowContext<T> {
  $implicit: T;
  index: number;
}

/** A reusable list: the parent decides how a row looks by passing a template. */
@Component({
  selector: 'app-ui-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  template: `
    <ul>
      @for (item of items(); track $index) {
        <li>
          <ng-container
            [ngTemplateOutlet]="row() ?? plain"
            [ngTemplateOutletContext]="{ $implicit: item, index: $index }"
          />
        </li>
      }
    </ul>
    <ng-template #plain let-item>{{ item }}</ng-template>
  `,
})
export class UiList<T> {
  readonly items = input.required<readonly T[]>();
  readonly row = input<TemplateRef<RowContext<T>>>();
}
