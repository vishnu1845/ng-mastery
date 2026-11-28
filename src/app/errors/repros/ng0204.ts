import {
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  Service,
  Type,
} from '@angular/core';
import { ReproPair } from './repro';

@Service()
class ApiClient {}

// BROKEN: no decorator, so Angular knows nothing about the constructor parameter
class ReportService {
  constructor(private readonly api: ApiClient) {}
}

// FIXED: inject() works in a plain class
class ReportServiceFixed {
  private readonly api = inject(ApiClient);
}

function provideAndGet(token: Type<unknown>) {
  return (env: EnvironmentInjector) => {
    const injector = createEnvironmentInjector([token], env);
    try {
      injector.get(token);
    } finally {
      injector.destroy();
    }
  };
}

export default [
  {
    broken: provideAndGet(ReportService),
    fixed: provideAndGet(ReportServiceFixed),
  },
] satisfies ReproPair[];
