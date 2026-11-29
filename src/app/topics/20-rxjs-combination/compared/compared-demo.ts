import { Component, DestroyRef, inject, signal } from '@angular/core';
import { combineLatest, concat, forkJoin, merge, race, Subject, withLatestFrom, zip } from 'rxjs';
import { MarbleDiagram, MarbleRun } from '../../19-rxjs-basic-operators/_shared/marbles';
import { joined, wait } from '../_shared/requests';

type Action = 'a' | 'b' | 'completeA' | 'completeB';

/** The example: the same steps every time, so the results can be compared. */
const SCRIPT: Action[] = ['a', 'b', 'a', 'a', 'b', 'completeA', 'b', 'completeB'];
const STEP_MS = 450;

/** Two Subjects you control, through seven combination operators at once. Time is in steps. */
@Component({
  imports: [MarbleDiagram],
  selector: 'app-compared-demo',
  styleUrl: './compared-demo.scss',
  templateUrl: './compared-demo.html',
})
export default class ComparedDemo {
  protected readonly run = new MarbleRun('steps');
  protected readonly playing = signal(false);
  protected readonly nextA = signal(1);
  protected readonly nextB = signal(1);
  protected readonly aDone = signal(false);
  protected readonly bDone = signal(false);
  protected readonly steps = signal(0);

  private a = new Subject<string>();
  private b = new Subject<string>();
  private destroyed = false;

  constructor() {
    this.reset();
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.run.stop();
    });
  }

  // A FRESH START: two new Subjects, every operator subscribed at once
  protected reset(): void {
    this.a = new Subject<string>();
    this.b = new Subject<string>();
    const a$ = this.a.asObservable();
    const b$ = this.b.asObservable();
    this.run.play([
      { code: 'a$', source$: a$, input: true },
      { code: 'b$', source$: b$, input: true },
      { code: 'merge(a$, b$)', source$: merge(a$, b$) },
      { code: 'concat(a$, b$)', source$: concat(a$, b$) },
      { code: 'combineLatest([a$, b$])', source$: combineLatest([a$, b$]), show: joined },
      { code: 'zip([a$, b$])', source$: zip([a$, b$]), show: joined },
      { code: 'a$.pipe(withLatestFrom(b$))', source$: a$.pipe(withLatestFrom(b$)), show: joined },
      { code: 'forkJoin([a$, b$])', source$: forkJoin([a$, b$]), show: joined },
      { code: 'race([a$, b$])', source$: race([a$, b$]) },
    ]);
    this.nextA.set(1);
    this.nextB.set(1);
    this.aDone.set(false);
    this.bDone.set(false);
    this.steps.set(0);
  }

  // ONE STEP: one action, one step further right on every line
  protected act(action: Action): void {
    this.run.step();
    this.steps.update((steps) => steps + 1);
    switch (action) {
      case 'a':
        this.a.next(`a${this.nextA()}`);
        this.nextA.update((n) => n + 1);
        break;
      case 'b':
        this.b.next(`b${this.nextB()}`);
        this.nextB.update((n) => n + 1);
        break;
      case 'completeA':
        this.a.complete();
        this.aDone.set(true);
        break;
      case 'completeB':
        this.b.complete();
        this.bDone.set(true);
        break;
    }
  }

  protected async playExample(): Promise<void> {
    this.reset();
    this.playing.set(true);
    for (const action of SCRIPT) {
      await wait(STEP_MS);
      if (this.destroyed) return;
      this.act(action);
    }
    this.playing.set(false);
  }
}
