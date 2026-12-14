import { Component, signal } from '@angular/core';

/** What the server sent for <app-greeting>: its HTML and hydration data. */
export const GREETING_HTML = {
  html: '<p class="msg">Hello, Naruto</p><button type="button">Likes: 0</button>',
  ngh: [{}],
};

/** A tiny component to hydrate in the sandbox. */
@Component({
  selector: 'app-greeting',
  template: `
    <p class="msg">Hello, {{ name() }}</p>
    <button type="button" (click)="likes.set(likes() + 1)">Likes: {{ likes() }}</button>
  `,
})
export class Greeting {
  readonly name = signal('Naruto');
  readonly likes = signal(0);
}

// MISMATCH: the server sent a <p>, this template starts with a <div>
@Component({
  selector: 'app-greeting-changed',
  template: `<div class="msg">Hello, {{ name() }}</div>`,
})
export class GreetingChanged {
  readonly name = signal('Naruto');
}
