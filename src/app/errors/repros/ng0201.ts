import {
  Component,
  createEnvironmentInjector,
  inject,
  Injectable,
  Service,
  Type,
} from '@angular/core';
import { render, Repro, ReproPair } from './repro';

// BROKEN: @Injectable() without providedIn, and no providers array lists it
@Injectable()
class CartStore {}

@Component({ selector: 'app-cart', template: '' })
class Cart {
  private readonly store = inject(CartStore);
}

// FIXED: @Service() is auto-provided in the root injector
@Service()
class CartStoreFixed {}

@Component({ selector: 'app-cart-fixed', template: '' })
class CartFixed {
  private readonly store = inject(CartStoreFixed);
}

/** Renders inside an injector named like a real app's root one, so the message matches an app's. */
function renderInApp(type: Type<unknown>): Repro {
  return (env) => {
    const app = createEnvironmentInjector([], env, 'Environment Injector');
    try {
      render(type, app);
    } finally {
      app.destroy();
    }
  };
}

export default [
  {
    broken: renderInApp(Cart),
    fixed: renderInApp(CartFixed),
  },
] satisfies ReproPair[];
