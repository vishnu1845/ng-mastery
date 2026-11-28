import {
  afterNextRender,
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  signal,
  Type,
} from '@angular/core';
import {
  ApiConfig,
  WithInjectable,
  WithInjectableRoot,
  WithoutDecorator,
  WithService,
  WithServiceNotAuto,
} from './candidates';

interface Result {
  ok: boolean;
  text: string;
}

interface Row {
  code: string;
  alone: Result;
  provided: Result;
}

/** Asks Angular for each class twice: with no provider, then listed in a providers array. */
@Component({
  selector: 'app-service-decorator-demo',
  styleUrl: './service-decorator-demo.scss',
  templateUrl: './service-decorator-demo.html',
})
export default class ServiceDecoratorDemo {
  private readonly injector = inject(EnvironmentInjector);
  protected readonly rows = signal<Row[]>([]);

  constructor() {
    // In the browser, so the ids count from this page's own app
    afterNextRender(() =>
      this.rows.set([
        this.measure('@Service()', WithService),
        this.measure('@Service({ autoProvided: false })', WithServiceNotAuto),
        this.measure("@Injectable({ providedIn: 'root' })", WithInjectableRoot),
        this.measure('@Injectable()', WithInjectable),
        this.measure('no decorator, uses inject()', WithoutDecorator),
        this.measure('@Service({ factory })', ApiConfig),
      ]),
    );
  }

  private measure(code: string, type: Type<unknown>): Row {
    // 1. Nothing lists it in providers: only auto-provided classes work
    const alone = get(() => this.injector.get(type));

    // 2. Listed in providers, like `providers: [Type]` on a component or route
    const scope = createEnvironmentInjector([type], this.injector);
    const provided = get(() => scope.get(type));
    scope.destroy();

    return { code, alone, provided };
  }
}

function get(read: () => unknown): Result {
  try {
    const value = read() as { id?: string };
    return { ok: true, text: value.id ?? JSON.stringify(value) };
  } catch (error) {
    return { ok: false, text: String((error as Error).message).match(/NG0\d+/)?.[0] ?? 'error' };
  }
}
