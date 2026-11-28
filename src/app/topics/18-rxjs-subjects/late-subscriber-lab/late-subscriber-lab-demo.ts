import { Component, DestroyRef, inject, signal } from '@angular/core';
import { LabSubject, SUBSCRIBERS, SubjectKind, Who } from '../_shared/lab-subject';
import { SubjectColumn } from '../_shared/subject-column';

const KINDS: SubjectKind[] = ['subject', 'behavior', 'replay', 'async'];

interface Step {
  code: string;
  run: (lab: LabSubject) => void;
}

/** The classic interview question, as a script: who gets what? */
const SCRIPT: Step[] = [
  { code: 'A subscribes', run: (lab) => lab.subscribe('A') },
  { code: 'next(1)', run: (lab) => lab.next(1) },
  { code: 'next(2)', run: (lab) => lab.next(2) },
  { code: 'B subscribes', run: (lab) => lab.subscribe('B') },
  { code: 'next(3)', run: (lab) => lab.next(3) },
  { code: 'complete()', run: (lab) => lab.complete() },
  { code: 'C subscribes', run: (lab) => lab.subscribe('C') },
];

const STEP_MS = 700;

/** Four subjects, one set of buttons: every action happens to all four at once. */
@Component({
  imports: [SubjectColumn],
  selector: 'app-late-subscriber-lab-demo',
  styleUrl: './late-subscriber-lab-demo.scss',
  templateUrl: './late-subscriber-lab-demo.html',
})
export default class LateSubscriberLabDemo {
  protected readonly subscribers = SUBSCRIBERS;
  protected readonly script = SCRIPT;
  protected readonly labs = signal<LabSubject[]>(this.createLabs());
  protected readonly nextValue = signal(1);
  protected readonly step = signal(-1);
  protected readonly playing = signal(false);
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.labs().forEach((lab) => lab.destroy());
    });
  }

  // ONE ACTION, FOUR SUBJECTS
  protected next(): void {
    const value = this.nextValue();
    this.labs().forEach((lab) => lab.next(value));
    this.nextValue.set(value + 1);
  }

  protected complete(): void {
    this.labs().forEach((lab) => lab.complete());
  }

  protected error(): void {
    this.labs().forEach((lab) => lab.error('boom'));
  }

  protected toggle(who: Who): void {
    const listening = this.labs()[0].listening()[who];
    this.labs().forEach((lab) => (listening ? lab.unsubscribe(who) : lab.subscribe(who)));
  }

  protected isListening(who: Who): boolean {
    return this.labs()[0].listening()[who];
  }

  protected reset(): void {
    this.labs().forEach((lab) => lab.destroy());
    this.labs.set(this.createLabs());
    this.nextValue.set(1);
    this.step.set(-1);
  }

  // THE SCRIPT: one step every 700 ms, so you can follow it
  protected async play(): Promise<void> {
    this.reset();
    this.playing.set(true);
    for (let index = 0; index < SCRIPT.length; index++) {
      if (this.destroyed) return;
      this.step.set(index);
      this.labs().forEach((lab) => SCRIPT[index].run(lab));
      await new Promise((resolve) => setTimeout(resolve, STEP_MS));
    }
    this.nextValue.set(4);
    this.playing.set(false);
  }

  private createLabs(): LabSubject[] {
    return KINDS.map((kind) => new LabSubject(kind, { bufferSize: 2, windowTime: Infinity }));
  }
}
