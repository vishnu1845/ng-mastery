import { Component, computed, input } from '@angular/core';

/** One line of text with `code` in backticks, for places where markdown's paragraphs don't fit. */
@Component({
  selector: 'app-inline-code',
  template: `
    @for (part of parts(); track $index) {
      @if (part.isCode) {
        <code>{{ part.text }}</code>
      } @else {
        <ng-container>{{ part.text }}</ng-container>
      }
    }
  `,
})
export class InlineCode {
  readonly text = input.required<string>();

  protected readonly parts = computed(() =>
    this.text()
      .split('`')
      .map((text, index) => ({ text, isCode: index % 2 === 1 }))
      .filter(({ text }) => text),
  );
}
