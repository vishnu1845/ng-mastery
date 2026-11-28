import { Component, input } from '@angular/core';

/** The small component the dynamic-component errors create. */
@Component({ selector: 'app-badge', template: '{{ label() }}' })
export class Badge {
  readonly label = input('');
}
