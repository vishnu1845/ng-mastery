// SECTION THE REMOTE: ANOTHER TEAM'S MICRO-FRONTEND
// Built on its own by scripts/build-testing-lab.mjs (like a separate repo and pipeline would), with
// its own copy of Angular. The host app never imports this file: it downloads the built bundle at
// run time and talks to it only through a custom element, its attributes and its DOM events.

import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  getPlatform,
  input,
  isDevMode,
  output,
  signal,
  VERSION,
} from '@angular/core';
import { createCustomElement } from '@angular/elements';
import { createApplication } from '@angular/platform-browser';

const MENU = ['Miso ramen', 'Shoyu ramen', 'Gyoza'];

@Component({
  selector: 'app-remote-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="welcome">Welcome, {{ guest() }}! (menu team, Angular {{ version }})</p>
    @for (dish of menu; track dish) {
      <button type="button" (click)="order(dish)">{{ dish }}</button>
    }
    <p class="count">Orders from this menu: {{ count() }}</p>
  `,
  styles: `
    :host {
      display: block;
      padding: 0.5rem 0.75rem;
      border: 2px dashed #f59e0b;
      border-radius: 6px;
    }

    button {
      margin: 0 0.25rem 0.25rem 0;
    }
  `,
})
class RemoteMenu {
  readonly guest = input('guest');
  readonly ordered = output<string>();
  protected readonly menu = MENU;
  protected readonly version = VERSION.full;
  protected readonly count = signal(0);

  protected order(dish: string): void {
    this.count.update((count) => count + 1);
    this.ordered.emit(dish);
  }
}

let defined: Promise<void> | undefined;

/** Starts the remote's own Angular app and registers <ichiraku-menu>, once per page. */
export function defineMenu(): Promise<void> {
  defined ??= createApplication().then((app) => {
    customElements.define(
      'ichiraku-menu',
      createCustomElement(RemoteMenu, { injector: app.injector }),
    );
  });
  return defined;
}

/** What the remote's copy of Angular looks like, for the host to compare. */
export const remoteAngular = {
  version: VERSION.full,
  ApplicationRef,
  devMode: isDevMode(),
  platform: () => getPlatform(),
};
