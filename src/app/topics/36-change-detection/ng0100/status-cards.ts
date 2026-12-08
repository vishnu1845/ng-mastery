import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  OnInit,
  output,
  signal,
} from '@angular/core';

// BROKEN: ngAfterViewInit changes a value the view already showed

@Component({
  selector: 'app-eager-status',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- NG0100 needs Eager
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<p class="line">{{ status }}</p>',
})
export class EagerStatus implements AfterViewInit {
  status = 'Loading';

  ngAfterViewInit(): void {
    this.status = 'Ready';
  }
}

/** The same code with no setting: OnPush. */
@Component({
  selector: 'app-on-push-status',
  template: '<p class="line">{{ status }}</p>',
})
export class OnPushStatus implements AfterViewInit {
  status = 'Loading';

  ngAfterViewInit(): void {
    this.status = 'Ready';
  }
}

// FIX 1: a signal tells Angular the view needs another look

@Component({
  selector: 'app-signal-status',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- NG0100 needs Eager
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<p class="line">{{ status() }}</p>',
})
export class SignalStatus implements AfterViewInit {
  readonly status = signal('Loading');

  ngAfterViewInit(): void {
    this.status.set('Ready');
  }
}

// FIX 2: set it before the view is checked

@Component({
  selector: 'app-init-status',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- NG0100 needs Eager
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<p class="line">{{ status }}</p>',
})
export class InitStatus implements OnInit {
  status = 'Loading';

  ngOnInit(): void {
    this.status = 'Ready';
  }
}

// BROKEN: a binding that gives a new value every time it is read

@Component({
  selector: 'app-lucky-number',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- NG0100 needs Eager
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<p class="line">{{ lucky() }}</p>',
})
export class LuckyNumber {
  lucky(): number {
    return Math.floor(Math.random() * 1000);
  }
}

// BROKEN: a child changes its parent's value while the parent is being checked

@Component({
  selector: 'app-title-child',
  template: '',
})
export class TitleChild implements OnInit {
  readonly ready = output<string>();

  ngOnInit(): void {
    this.ready.emit('Hokage office');
  }
}

@Component({
  selector: 'app-title-parent',
  imports: [TitleChild],
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- NG0100 needs Eager
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <p class="line">{{ title }}</p>
    <app-title-child (ready)="title = $event" />
  `,
})
export class TitleParent {
  title = 'Loading';
}
