import { inject, Injectable, InjectionToken, ModuleWithProviders, NgModule } from '@angular/core';

// CORE MODULE: app-wide singletons, imported once by the root module

@Injectable()
export class OrderClock {
  readonly opened = 'Ichiraku opened at 11:00';
}

@NgModule({ providers: [OrderClock] })
export class CoreModule {
  constructor() {
    // The guard every pre-standalone app had: a second import would make second singletons
    if (inject(CoreModule, { optional: true, skipSelf: true })) {
      throw new Error('CoreModule is already loaded. Import it in AppModule only.');
    }
  }
}

// forRoot / forChild: one module, providers only for the root

export interface ToastConfig {
  position: 'top' | 'bottom';
}

export const TOAST_CONFIG = new InjectionToken<ToastConfig>('TOAST_CONFIG');

@NgModule({})
export class ToastModule {
  /** For the root module: the components plus the providers, once. */
  static forRoot(config: ToastConfig): ModuleWithProviders<ToastModule> {
    return { ngModule: ToastModule, providers: [{ provide: TOAST_CONFIG, useValue: config }] };
  }

  /** For feature modules: the components only, so the root's providers stay the only ones. */
  static forChild(): ModuleWithProviders<ToastModule> {
    return { ngModule: ToastModule, providers: [] };
  }
}
