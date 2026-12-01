import { Component, inject, signal } from '@angular/core';
import {
  FeedCounter,
  InConstructor,
  InOnInit,
  RootService,
  ScopedService,
  WithDestroyRef,
} from './feed';

type Way = 'constructor' | 'onInit' | 'destroyRef' | 'scoped' | 'root';

interface Option {
  id: Way;
  label: string;
  code: string;
}

/** The same never-ending stream, ended five ways. How many subscriptions stay open? */
@Component({
  imports: [InConstructor, InOnInit, WithDestroyRef, ScopedService, RootService],
  selector: 'app-take-until-destroyed-demo',
  styleUrl: './take-until-destroyed-demo.scss',
  templateUrl: './take-until-destroyed-demo.html',
})
export default class TakeUntilDestroyedDemo {
  protected readonly counter = inject(FeedCounter);
  protected readonly way = signal<Way>('constructor');
  protected readonly shown = signal(false);

  protected readonly options: Option[] = [
    {
      id: 'constructor',
      label: 'constructor',
      code: 'constructor() {\n  feed$.pipe(takeUntilDestroyed()).subscribe();\n}',
    },
    {
      id: 'onInit',
      label: '❌ ngOnInit',
      code: 'ngOnInit() {\n  feed$.pipe(takeUntilDestroyed()).subscribe();\n}',
    },
    {
      id: 'destroyRef',
      label: 'ngOnInit + DestroyRef',
      code: 'ngOnInit() {\n  feed$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe();\n}',
    },
    {
      id: 'scoped',
      label: 'component service',
      code: '@Component({ providers: [Poller] })\n// Poller: constructor() { feed$.pipe(takeUntilDestroyed()).subscribe(); }',
    },
    {
      id: 'root',
      label: 'root service',
      code: "@Injectable({ providedIn: 'root' })\n// Poller: constructor() { feed$.pipe(takeUntilDestroyed()).subscribe(); }",
    },
  ];

  protected pick(way: Way): void {
    this.shown.set(false);
    this.way.set(way);
  }

  protected codeOf(way: Way): string {
    return this.options.find((option) => option.id === way)?.code ?? '';
  }
}
