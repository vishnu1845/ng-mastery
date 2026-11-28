import { createEnvironmentInjector, inject, Service, signal } from '@angular/core';
import { ReproPair } from './repro';

// BROKEN: two services that inject each other
@Service()
class AuthStore {
  private readonly users = inject(UserStore);
}

@Service()
class UserStore {
  private readonly auth = inject(AuthStore);
}

// FIXED: both inject a third service
@Service()
class SessionStore {
  readonly userId = signal<number | null>(null);
}

@Service()
class AuthStoreFixed {
  private readonly session = inject(SessionStore);
}

@Service()
class UserStoreFixed {
  private readonly session = inject(SessionStore);
}

// A child injector keeps these instances out of the app's root injector
export default [
  {
    broken: (env) => {
      const injector = createEnvironmentInjector([AuthStore, UserStore], env);
      try {
        injector.get(AuthStore);
      } finally {
        injector.destroy();
      }
    },
    fixed: (env) => {
      const injector = createEnvironmentInjector(
        [SessionStore, AuthStoreFixed, UserStoreFixed],
        env,
      );
      injector.get(AuthStoreFixed);
      injector.get(UserStoreFixed);
      injector.destroy();
    },
  },
] satisfies ReproPair[];
