import { Component, inject, Service, signal } from '@angular/core';

// THE SAME COUNTER, KEPT IN TWO PLACES

/** LOCAL STATE: the count lives in the component, so each copy has its own and loses it when destroyed. */
@Component({
  selector: 'app-local-counter',
  template: `
    <button type="button" class="btn-ghost" (click)="count.set(count() + 1)">
      Likes: <span class="value">{{ count() }}</span>
    </button>
  `,
  styleUrl: '../_shared/state-lesson.scss',
})
export class LocalCounter {
  readonly count = signal(0);
}

/** SHARED STATE: one count in a root service, the same for every component that injects it. */
@Service()
export class LikeStore {
  readonly count = signal(0);
}

@Component({
  selector: 'app-shared-counter',
  template: `
    <button type="button" class="btn-ghost" (click)="store.count.set(store.count() + 1)">
      Likes: <span class="value">{{ store.count() }}</span>
    </button>
  `,
  styleUrl: '../_shared/state-lesson.scss',
})
export class SharedCounter {
  protected readonly store = inject(LikeStore);
}
