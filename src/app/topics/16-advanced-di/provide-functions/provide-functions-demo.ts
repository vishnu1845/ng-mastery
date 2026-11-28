import {
  Component,
  createEnvironmentInjector,
  DestroyRef,
  EnvironmentInjector,
  inject,
} from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { provideToasts, ToastScreen } from './toasts';

/**
 * Two "apps" set up with the same provideToasts() function and different options.
 * Each gets its own environment injector, like two app.config.ts files would.
 */
@Component({
  imports: [NgComponentOutlet],
  selector: 'app-provide-functions-demo',
  styleUrl: './provide-functions-demo.scss',
  templateUrl: './provide-functions-demo.html',
})
export default class ProvideFunctionsDemo {
  private readonly env = inject(EnvironmentInjector);
  protected readonly screen = ToastScreen;

  // app.config.ts of app 1: the defaults
  protected readonly shopApp = createEnvironmentInjector([provideToasts()], this.env);

  // app.config.ts of app 2: its own options
  protected readonly adminApp = createEnvironmentInjector(
    [provideToasts({ position: 'top', duration: 4000, label: 'Admin' })],
    this.env,
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.shopApp.destroy();
      this.adminApp.destroy();
    });
  }
}
