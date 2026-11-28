import { Component, signal } from '@angular/core';
import { AsyncSubject } from 'rxjs';
import { Case, CaseList } from '../_shared/case-list';
import { record, show } from '../_shared/record';
import { SubjectPlayground } from '../_shared/subject-playground';
import { ConfigLoader } from './config-loader';

interface Caller {
  name: string;
  at: number;
  got: string | null;
}

@Component({
  imports: [SubjectPlayground, CaseList],
  selector: 'app-async-subject-demo',
  styleUrl: './async-subject-demo.scss',
  templateUrl: './async-subject-demo.html',
})
export default class AsyncSubjectDemo {
  // ONLY THE LAST VALUE, ONLY ON COMPLETE
  protected readonly cases: Case[] = [
    {
      code: 'subscribe(), next(1), next(2), next(3)',
      run: () => {
        const subject = new AsyncSubject<number>();
        const got: string[] = [];
        record(subject, got);
        [1, 2, 3].forEach((value) => subject.next(value));
        return `got: ${show(got)}`;
      },
    },
    {
      code: '…then complete()',
      run: () => {
        const subject = new AsyncSubject<number>();
        const got: string[] = [];
        record(subject, got);
        [1, 2, 3].forEach((value) => subject.next(value));
        subject.complete();
        return `got: ${show(got)}`;
      },
    },
    {
      code: 'complete() with no next()',
      run: () => {
        const subject = new AsyncSubject<number>();
        const got: string[] = [];
        record(subject, got);
        subject.complete();
        return `got: ${show(got)}`;
      },
    },
    {
      code: "next(1), next(2), error('boom')",
      run: () => {
        const subject = new AsyncSubject<number>();
        const got: string[] = [];
        record(subject, got);
        subject.next(1);
        subject.next(2);
        subject.error(new Error('boom'));
        return `got: ${show(got)}`;
      },
    },
  ];

  // CACHE A ONE-TIME RESULT: three callers, at 0, 200 and 900 ms
  protected readonly callers = signal<Caller[]>([]);
  protected readonly requests = signal<number | null>(null);

  protected loadThreeTimes(): void {
    const loader = new ConfigLoader(400);
    const started = performance.now();
    this.requests.set(null);
    this.callers.set([
      { name: 'Header', at: 0, got: null },
      { name: 'Sidebar', at: 200, got: null },
      { name: 'Footer', at: 900, got: null },
    ]);

    this.callers().forEach((caller, index) => {
      setTimeout(() => {
        loader.load().subscribe((config) => {
          const ms = Math.round(performance.now() - started);
          this.callers.update((callers) =>
            callers.map((item, i) =>
              i === index
                ? { ...item, got: `${config.theme}, ${config.apiUrl} at ${ms} ms` }
                : item,
            ),
          );
          this.requests.set(loader.requests);
        });
      }, caller.at);
    });
  }
}
