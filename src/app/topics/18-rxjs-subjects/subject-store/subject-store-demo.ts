import { Component, inject, signal } from '@angular/core';
import { TaskStoreRx, TaskStoreSignal } from './task-store';
import { RxTaskView, SignalTaskView } from './task-views';

type Kind = 'rx' | 'signal';

/** The same task store twice: once with a BehaviorSubject, once with a signal. */
@Component({
  imports: [RxTaskView, SignalTaskView],
  providers: [TaskStoreRx, TaskStoreSignal],
  selector: 'app-subject-store-demo',
  styleUrl: './subject-store-demo.scss',
  templateUrl: './subject-store-demo.html',
})
export default class SubjectStoreDemo {
  private readonly rx = inject(TaskStoreRx);
  private readonly signals = inject(TaskStoreSignal);

  protected readonly kind = signal<Kind>('rx');
  protected readonly title = signal('Ship it');

  private get store(): TaskStoreRx | TaskStoreSignal {
    return this.kind() === 'rx' ? this.rx : this.signals;
  }

  protected add(): void {
    this.store.add(this.title());
  }

  protected addByMutating(): void {
    this.store.addByMutating(this.title());
  }

  /** What the store really holds. Read on every check of this component. */
  protected inStore(): number {
    return this.store.count();
  }
}
