import {
  AfterViewInit,
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  EnvironmentInjector,
  signal,
  Type,
} from '@angular/core';
import { mount, ReproPair } from './repro';

// BROKEN: a lifecycle hook changes a value the view already showed
@Component({
  selector: 'app-status',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- NG0100 needs Eager
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<p>{{ status }}</p>',
})
class Status implements AfterViewInit {
  status = 'Loading';

  ngAfterViewInit(): void {
    this.status = 'Ready';
  }
}

// FIXED: a signal tells Angular to check the view again
@Component({
  selector: 'app-status-fixed',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- NG0100 needs Eager
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<p>{{ status() }}</p>',
})
class StatusFixed implements AfterViewInit {
  readonly status = signal('Loading');

  ngAfterViewInit(): void {
    this.status.set('Ready');
  }
}

// A full app update: in development, tick() checks every view a second time
function renderAndTick(type: Type<unknown>, env: EnvironmentInjector): void {
  const appRef = env.get(ApplicationRef);
  const ref = mount(type, env);
  appRef.attachView(ref.hostView);
  try {
    appRef.tick();
  } finally {
    ref.destroy();
  }
}

export default [
  {
    broken: (env) => renderAndTick(Status, env),
    fixed: (env) => renderAndTick(StatusFixed, env),
  },
] satisfies ReproPair[];
