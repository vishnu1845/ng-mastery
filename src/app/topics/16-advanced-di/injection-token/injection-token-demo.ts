import {
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiBadge, FEATURE_FLAGS, FlagsBadge, MockZone } from './tokens';

/** A token with a default, a token without one, and a zone that provides both. */
@Component({
  imports: [ApiBadge, FlagsBadge, MockZone, RouterLink],
  selector: 'app-injection-token-demo',
  styleUrl: './injection-token-demo.scss',
  templateUrl: './injection-token-demo.html',
})
export default class InjectionTokenDemo {
  private readonly env = inject(EnvironmentInjector);
  protected readonly thrown = signal('');

  // WITHOUT { optional: true }: an empty injector has nothing to give
  protected injectRequired(): void {
    const empty = createEnvironmentInjector([], this.env);
    try {
      empty.get(FEATURE_FLAGS);
      this.thrown.set('No error.');
    } catch (error) {
      this.thrown.set((error as Error).message);
    } finally {
      empty.destroy();
    }
  }
}
