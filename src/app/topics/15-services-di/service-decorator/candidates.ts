import { inject, Injectable, Service } from '@angular/core';
import { InstanceIds } from '../_shared/instance-ids';

// The same tiny class, declared six ways. The demo asks Angular for each one.

@Service()
export class WithService {
  readonly id = inject(InstanceIds).next('WithService');
}

@Service({ autoProvided: false })
export class WithServiceNotAuto {
  readonly id = inject(InstanceIds).next('WithServiceNotAuto');
}

@Injectable({ providedIn: 'root' })
export class WithInjectableRoot {
  readonly id = inject(InstanceIds).next('WithInjectableRoot');
}

@Injectable()
export class WithInjectable {
  readonly id = inject(InstanceIds).next('WithInjectable');
}

// No decorator at all: it still works when provided, because it uses inject()
export class WithoutDecorator {
  readonly id = inject(InstanceIds).next('WithoutDecorator');
}

// The factory decides what the service is: here, a plain config object
@Service({ factory: () => ({ apiUrl: '/api/v2', retries: 3 }) })
export class ApiConfig {
  declare readonly apiUrl: string;
  declare readonly retries: number;
}
