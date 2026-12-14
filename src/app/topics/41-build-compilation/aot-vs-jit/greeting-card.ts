import { Component, input } from '@angular/core';

/** The template, kept in a constant so the JIT demo can compile the very same text. */
export const GREETING_TEMPLATE = `<p>Hello, {{ name() }}!</p>
@if (name().length > 5) {
  <p>That is a long name.</p>
}`;

/** An ordinary component: the AOT compiler turned its template into code during ng build. */
@Component({
  selector: 'app-greeting-card',
  template: GREETING_TEMPLATE,
})
export class GreetingCard {
  readonly name = input<string>('Naruto');
}
