import { Component, computed, inject, Signal } from '@angular/core';
import { GreetingStore, injectLoudGreeting } from './greeting-store';

/** NEW: inject() in a field. The next field can use the service right away. */
@Component({
  selector: 'app-greeting-inject',
  styleUrl: './greeting-cards.scss',
  template: `
    <p class="title">inject() in a field</p>
    <p>{{ loud() }}</p>
    <p class="mono">{{ store.id }}</p>
  `,
})
export class GreetingInject {
  protected readonly store = inject(GreetingStore);
  protected readonly loud = computed(() => this.store.greeting().toUpperCase());
}

/**
 * OLD: constructor injection. `loud` can't be a field initializer here: the build fails
 * with TS2729, because fields run before the constructor assigns `store`.
 */
@Component({
  selector: 'app-greeting-constructor',
  styleUrl: './greeting-cards.scss',
  template: `
    <p class="title">constructor injection</p>
    <p>{{ loud() }}</p>
    <p class="mono">{{ store.id }}</p>
  `,
})
export class GreetingConstructor {
  protected readonly loud: Signal<string>;

  // eslint-disable-next-line @angular-eslint/prefer-inject -- the old way, shown on purpose
  constructor(protected readonly store: GreetingStore) {
    this.loud = computed(() => this.store.greeting().toUpperCase());
  }
}

/** NEWEST: the whole setup lives in a reusable function. */
@Component({
  selector: 'app-greeting-function',
  styleUrl: './greeting-cards.scss',
  template: `
    <p class="title">injectLoudGreeting() in a field</p>
    <p>{{ loud() }}</p>
    <p class="mono">{{ store.id }}</p>
  `,
})
export class GreetingFunction {
  protected readonly store = inject(GreetingStore);
  protected readonly loud = injectLoudGreeting();
}
