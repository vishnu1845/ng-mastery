import { afterNextRender, Component, input, signal } from '@angular/core';
import { markLoaded } from './loaded';

markLoaded('like-box');

/** A like button in a @defer block. It marks itself once it is hydrated (or rendered) in the browser. */
@Component({
  selector: 'app-like-box',
  template: `
    <button type="button" [attr.data-box]="label()" (click)="likes.set(likes() + 1)">
      {{ label() }}: {{ likes() }} likes
    </button>
  `,
  host: { '[attr.data-hydrated]': 'hydrated()' },
})
export class LikeBox {
  readonly label = input.required<string>();
  protected readonly likes = signal(0);
  protected readonly hydrated = signal(false);

  constructor() {
    afterNextRender(() => this.hydrated.set(true));
  }
}
