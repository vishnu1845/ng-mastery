import { Component } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { Case, CaseList } from '../_shared/case-list';
import { record, show } from '../_shared/record';
import { SubjectPlayground } from '../_shared/subject-playground';

/** The playground, then the BehaviorSubject details: .value, sync delivery, after the end. */
@Component({
  imports: [SubjectPlayground, CaseList],
  selector: 'app-behavior-subject-demo',
  styleUrl: './behavior-subject-demo.scss',
  templateUrl: './behavior-subject-demo.html',
})
export default class BehaviorSubjectDemo {
  // SUBJECT VS BEHAVIORSUBJECT: the same steps on both
  protected readonly compare: Case[] = [
    {
      code: 'next(1) before anyone subscribes, then subscribe()',
      run: () => {
        const plain = new Subject<number>();
        const behavior = new BehaviorSubject<number>(0);
        const fromPlain: string[] = [];
        const fromBehavior: string[] = [];
        plain.next(1);
        behavior.next(1);
        record(plain, fromPlain);
        record(behavior, fromBehavior);
        return `Subject: ${show(fromPlain)} | BehaviorSubject: ${show(fromBehavior)}`;
      },
    },
    {
      code: 'subscribe() before any next()',
      run: () => {
        const fromPlain: string[] = [];
        const fromBehavior: string[] = [];
        record(new Subject<number>(), fromPlain);
        record(new BehaviorSubject<number>(0), fromBehavior);
        return `Subject: ${show(fromPlain)} | BehaviorSubject: ${show(fromBehavior)}`;
      },
    },
  ];

  // THE DETAILS: each on a fresh new BehaviorSubject(5)
  protected readonly details: Case[] = [
    {
      code: 'subject.value',
      run: () => String(new BehaviorSubject(5).value),
    },
    {
      code: "log('before');\nsubject.subscribe((v) => log(v));\nlog('after');",
      run: () => {
        const order = ['before'];
        new BehaviorSubject(5).subscribe((value) => order.push(String(value)));
        order.push('after');
        return order.join(' → ');
      },
    },
    {
      code: 'subject.complete();\nsubject.value',
      run: () => {
        const subject = new BehaviorSubject(5);
        subject.complete();
        return String(subject.value);
      },
    },
    {
      code: 'subject.complete();\nsubject.subscribe(…)   // a late subscriber',
      run: () => {
        const subject = new BehaviorSubject(5);
        subject.complete();
        const got: string[] = [];
        record(subject, got);
        return `got: ${show(got)}`;
      },
    },
    {
      code: "subject.error(new Error('boom'));\nsubject.value",
      run: () => {
        const subject = new BehaviorSubject(5);
        subject.error(new Error('boom'));
        return String(subject.value);
      },
    },
  ];
}
