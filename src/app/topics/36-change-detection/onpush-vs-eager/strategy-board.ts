import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Directive,
  DoCheck,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RenderCount } from '../_shared/render-count';

export interface User {
  name: string;
}

const CHILD_TEMPLATE = `
  <p class="line">
    {{ user().name }} · note "{{ note }}" · signal "{{ status() }}" · ran {{ renders.hit() }}×
  </p>
  <button type="button" class="btn btn-ghost" (click)="note = 'clicked'">Click inside</button>
`;

/** Shared parts: a plain field, a signal, and counters. */
@Directive()
abstract class Child implements DoCheck {
  readonly user = input.required<User>();
  note = 'start';
  readonly status = signal('start');
  readonly renders = new RenderCount();
  /** How many times the parent's check reached this component. */
  doChecks = 0;
  readonly cdr = inject(ChangeDetectorRef);

  ngDoCheck(): void {
    this.doChecks++;
  }
}

// NO SETTING: Angular 22 makes it OnPush
@Component({ selector: 'app-default-child', template: CHILD_TEMPLATE })
export class DefaultChild extends Child {}

// EAGER: checked every time the parent is (the default before v22)
@Component({
  selector: 'app-eager-child',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- compared on purpose
  changeDetection: ChangeDetectionStrategy.Eager,
  template: CHILD_TEMPLATE,
})
export class EagerChild extends Child {}

/** An Eager component inside an OnPush one. */
@Component({
  selector: 'app-eager-grandchild',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- compared on purpose
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<p class="line">grandchild note "{{ note }}"</p>',
})
export class EagerGrandchild {
  note = 'start';
}

@Component({
  selector: 'app-on-push-parent',
  imports: [EagerGrandchild],
  template: '<app-eager-grandchild />',
})
export class OnPushParent {
  readonly grandchild = viewChild.required(EagerGrandchild);
}

/** The parent: Eager, so every refresh of it reaches both children. */
@Component({
  selector: 'app-strategy-board',
  imports: [DefaultChild, EagerChild, OnPushParent],
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- the parent always refreshes
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div class="sides">
      <section class="side">
        <h4 class="side-title">No setting (OnPush)</h4>
        <app-default-child data-testid="default" [user]="user" />
      </section>
      <section class="side">
        <h4 class="side-title">ChangeDetectionStrategy.Eager</h4>
        <app-eager-child data-testid="eager" [user]="user" />
      </section>
    </div>
    <app-on-push-parent data-testid="nested" />
    <div class="actions">
      <button type="button" class="btn" (click)="changeFields()">Change both plain fields</button>
      <button type="button" class="btn" (click)="user.name = user.name + '!'">
        Mutate user.name
      </button>
      <button type="button" class="btn" (click)="user = { name: 'Goku' }">New user object</button>
    </div>
  `,
  styleUrl: '../_shared/cd-lesson.scss',
})
export class StrategyBoard {
  user: User = { name: 'Naruto' };
  readonly onPush = viewChild.required(DefaultChild);
  readonly eager = viewChild.required(EagerChild);
  readonly nested = viewChild.required(OnPushParent);

  /** A plain field in each child: no signal, no event inside them. */
  changeFields(): void {
    this.onPush().note = 'changed';
    this.eager().note = 'changed';
  }
}
