import { Component, DestroyRef, inject, input, OnInit, signal } from '@angular/core';
import { LabSubject, ReplayOptions, SubjectKind, Who } from './lab-subject';
import { SubjectColumn } from './subject-column';

/**
 * Play with one subject: send values, end it, and let A, B and C join and leave at any time.
 * Used by the Subject, BehaviorSubject, ReplaySubject and AsyncSubject lessons.
 */
@Component({
  imports: [SubjectColumn],
  selector: 'app-subject-playground',
  template: `
    @if (kind() === 'replay') {
      <div class="options">
        <div class="segmented" role="radiogroup" aria-label="Buffer size">
          @for (size of sizes; track size) {
            <button
              type="button"
              role="radio"
              class="mono"
              [attr.aria-checked]="replay().bufferSize === size"
              (click)="setReplay({ bufferSize: size })"
            >
              {{ size === infinity ? 'keep all' : 'keep ' + size }}
            </button>
          }
        </div>
        <div class="segmented" role="radiogroup" aria-label="Window time">
          @for (time of times; track time) {
            <button
              type="button"
              role="radio"
              class="mono"
              [attr.aria-checked]="replay().windowTime === time"
              (click)="setReplay({ windowTime: time })"
            >
              {{ time === infinity ? 'no time limit' : 'for ' + time + ' ms' }}
            </button>
          }
        </div>
      </div>
    }

    <pre class="code mono">const subject = {{ lab().code }};</pre>

    <div class="actions">
      <button type="button" class="mono" (click)="next()">next({{ nextValue() }})</button>
      <button type="button" class="mono" (click)="lab().complete()">complete()</button>
      <button type="button" class="mono" (click)="lab().error('boom')">error(boom)</button>
      <button type="button" (click)="reset()">Reset</button>
    </div>

    <app-subject-column [lab]="lab()" (subscriberClick)="toggle($event)" />
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: var(--space-3);
    }

    .options,
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }

    .code {
      margin: 0;
      padding: var(--space-3);
      overflow-x: auto;
      border-radius: var(--radius-sm);
      background: var(--code-bg);
      font-size: var(--fs-xs);
    }
  `,
})
export class SubjectPlayground implements OnInit {
  readonly kind = input.required<SubjectKind>();

  protected readonly infinity = Infinity;
  protected readonly sizes = [1, 2, Infinity];
  protected readonly times = [Infinity, 1000];
  protected readonly replay = signal<ReplayOptions>({ bufferSize: 2, windowTime: Infinity });
  protected readonly lab = signal<LabSubject>(new LabSubject('subject'));
  protected readonly nextValue = signal(1);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.lab().destroy());
  }

  ngOnInit(): void {
    this.reset();
  }

  protected next(): void {
    this.lab().next(this.nextValue());
    this.nextValue.update((value) => value + 1);
  }

  protected toggle(who: Who): void {
    if (this.lab().listening()[who]) this.lab().unsubscribe(who);
    else this.lab().subscribe(who);
  }

  protected setReplay(change: Partial<ReplayOptions>): void {
    this.replay.update((replay) => ({ ...replay, ...change }));
    this.reset();
  }

  // RESET: a brand-new subject, nobody subscribed
  protected reset(): void {
    this.lab().destroy();
    this.lab.set(new LabSubject(this.kind(), this.replay()));
    this.nextValue.set(1);
  }
}
