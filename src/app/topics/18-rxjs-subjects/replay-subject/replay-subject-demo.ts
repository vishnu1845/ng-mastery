import { Component } from '@angular/core';
import { BehaviorSubject, ReplaySubject, Subject } from 'rxjs';
import { Case, CaseList } from '../_shared/case-list';
import { record, show } from '../_shared/record';
import { SubjectPlayground } from '../_shared/subject-playground';

/** Runs the same steps on a ReplaySubject(1) and a BehaviorSubject(0), then a late subscriber joins. */
function compare(steps: (subject: Subject<number>) => void): string {
  const replay = new ReplaySubject<number>(1);
  const behavior = new BehaviorSubject<number>(0);
  steps(replay);
  steps(behavior);
  const fromReplay: string[] = [];
  const fromBehavior: string[] = [];
  record(replay, fromReplay);
  record(behavior, fromBehavior);
  return `ReplaySubject(1): ${show(fromReplay)} | BehaviorSubject(0): ${show(fromBehavior)}`;
}

/** The playground with buffer and time options, then ReplaySubject(1) vs BehaviorSubject. */
@Component({
  imports: [SubjectPlayground, CaseList],
  selector: 'app-replay-subject-demo',
  styleUrl: './replay-subject-demo.scss',
  templateUrl: './replay-subject-demo.html',
})
export default class ReplaySubjectDemo {
  protected readonly cases: Case[] = [
    {
      code: 'nothing sent yet, a late subscriber joins',
      run: () => compare(() => undefined),
    },
    {
      code: 'next(1), then a late subscriber joins',
      run: () => compare((subject) => subject.next(1)),
    },
    {
      code: 'next(1), complete(), then a late subscriber joins',
      run: () =>
        compare((subject) => {
          subject.next(1);
          subject.complete();
        }),
    },
    {
      code: "next(1), error('boom'), then a late subscriber joins",
      run: () =>
        compare((subject) => {
          subject.next(1);
          subject.error(new Error('boom'));
        }),
    },
  ];
}
