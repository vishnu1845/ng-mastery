import { Component, resource } from '@angular/core';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A menu loaded with resource(): every state has its own branch, so no read can throw. */
@Component({
  selector: 'app-today-menu',
  template: `
    @if (menu.isLoading()) {
      <p class="line">Loading the menu…</p>
    } @else if (menu.error(); as error) {
      <div class="callout">
        <p class="line">Could not load the menu: {{ error.message }}</p>
        <button type="button" (click)="menu.reload()">Try again</button>
      </div>
    } @else if (menu.hasValue()) {
      <p class="line">Today: {{ menu.value() }}</p>
    }
  `,
})
export class TodayMenu {
  /** Not a signal: only reload() asks the kitchen again. */
  closed = false;

  readonly menu = resource({
    loader: async () => {
      await wait(150);
      if (this.closed) throw new Error('The kitchen is closed');
      return 'Miso ramen';
    },
  });
}
