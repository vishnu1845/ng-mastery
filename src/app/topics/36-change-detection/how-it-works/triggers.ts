import { AsyncPipe } from '@angular/common';
import { afterEveryRender, Component, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { RenderCount } from '../_shared/render-count';

/** Four ways to change what the screen shows. Which ones does Angular notice? */
@Component({
  selector: 'app-triggers',
  imports: [AsyncPipe],
  template: `
    <dl class="readout">
      <dt>signal</dt>
      <dd data-testid="signal">{{ fromSignal() }}</dd>
      <dt>plain field</dt>
      <dd data-testid="field">{{ fromField }}</dd>
      <dt>async pipe</dt>
      <dd data-testid="stream">{{ stream | async }}</dd>
      <dt>template ran</dt>
      <dd data-testid="renders">{{ renders.hit() }} times</dd>
    </dl>
    <div class="actions">
      <button type="button" class="btn" (click)="setSignal()">signal.update()</button>
      <button type="button" class="btn" (click)="fieldLater()">setTimeout → field++</button>
      <button type="button" class="btn" (click)="fieldNow()">(click) → field++</button>
      <button type="button" class="btn" (click)="emit()">subject.next()</button>
    </div>
  `,
  styleUrl: '../_shared/cd-lesson.scss',
})
export class Triggers {
  readonly fromSignal = signal(0);
  fromField = 0;
  readonly stream = new Subject<number>();
  private streamValue = 0;
  readonly renders = new RenderCount();
  /** Change detection runs of the whole app. */
  ticks = 0;

  constructor() {
    afterEveryRender(() => this.ticks++);
  }

  // A SIGNAL: Angular is told, it schedules change detection
  setSignal(): void {
    this.fromSignal.update((count) => count + 1);
  }

  // A TIMER: nobody tells Angular
  fieldLater(): void {
    setTimeout(() => this.fromField++, 0);
  }

  // A TEMPLATE EVENT: the listener marks the view dirty
  fieldNow(): void {
    this.fromField++;
  }

  // THE ASYNC PIPE: calls markForCheck() on every value
  emit(): void {
    this.stream.next(++this.streamValue);
  }
}
