import { Component, inject, signal } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { Case, CaseList } from '../_shared/case-list';
import { record, show } from '../_shared/record';
import { SubjectPlayground } from '../_shared/subject-playground';
import { Bell, NotificationBus, SaveButton, Toast } from './notification-bus';

interface Shared {
  runs: number;
  a: string;
  b: string;
}

/** A cold Observable: every subscribe() runs the producer and draws a new number. */
function random$(onRun: () => void): Observable<number> {
  return new Observable<number>((subscriber) => {
    onRun();
    subscriber.next(Math.round(Math.random() * 1000));
    subscriber.complete();
  });
}

@Component({
  imports: [SubjectPlayground, CaseList, SaveButton, Toast, Bell],
  providers: [NotificationBus],
  selector: 'app-subject-demo',
  styleUrl: './subject-demo.scss',
  templateUrl: './subject-demo.html',
})
export default class SubjectDemo {
  private readonly bus = inject(NotificationBus);

  // ONE PRODUCER FOR EVERYONE: a Subject is also an observer
  protected readonly direct = signal<Shared | null>(null);
  protected readonly viaSubject = signal<Shared | null>(null);

  protected subscribeDirectly(): void {
    let runs = 0;
    const source$ = random$(() => runs++);
    const got: number[] = [];
    source$.subscribe((value) => got.push(value));
    source$.subscribe((value) => got.push(value));
    this.direct.set({ runs, a: String(got[0]), b: String(got[1]) });
  }

  protected subscribeThroughSubject(): void {
    let runs = 0;
    const source$ = random$(() => runs++);
    const subject = new Subject<number>();
    const got: number[] = [];
    subject.subscribe((value) => got.push(value));
    subject.subscribe((value) => got.push(value));
    source$.subscribe(subject); // the Subject is the observer
    this.viaSubject.set({ runs, a: String(got[0]), b: String(got[1]) });
  }

  // COMPLETE VS UNSUBSCRIBE: on a fresh Subject each time
  protected readonly cases: Case[] = [
    {
      code: 'subject.complete();\nsubject.next(1);',
      run: () => {
        const subject = new Subject<number>();
        const got: string[] = [];
        record(subject, got);
        subject.complete();
        subject.next(1);
        return `subscriber got: ${show(got)}. No error, next(1) was ignored`;
      },
    },
    {
      code: 'subject.unsubscribe();\nsubject.next(1);',
      run: () => {
        const subject = new Subject<number>();
        subject.unsubscribe();
        subject.next(1);
        return 'no error';
      },
    },
    {
      code: 'subject.unsubscribe();\nsubject.subscribe();',
      run: () => {
        const subject = new Subject<number>();
        subject.unsubscribe();
        subject.subscribe();
        return 'no error';
      },
    },
  ];

  // ASOBSERVABLE: what a component gets from the bus
  protected readonly nextOnEvents = typeof (this.bus.events$ as unknown as Subject<string>).next;
  protected readonly eventsIsSubject = this.bus.events$ instanceof Subject;
}
