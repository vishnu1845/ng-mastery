import { isPlatformBrowser } from '@angular/common';
import { afterNextRender, Component, inject, PLATFORM_ID, signal } from '@angular/core';
import { ResolveFn } from '@angular/router';

/** Holds the page back for 1.5 s in the browser only, so there is time to click before hydration. */
export const slowInBrowser: ResolveFn<boolean> = () =>
  isPlatformBrowser(inject(PLATFORM_ID))
    ? new Promise((resolve) => setTimeout(() => resolve(true), 1500))
    : true;

/** A like button. Its server HTML is on screen 1.5 s before Angular hydrates it. */
@Component({
  selector: 'app-like-counter',
  template: `
    <div class="page-box">
      <button type="button" data-testid="like" (click)="likes.set(likes() + 1)">
        Likes: {{ likes() }}
      </button>
      <p class="line" data-testid="state">
        {{ hydrated() ? 'Hydrated' : 'Server HTML, not hydrated yet' }}
      </p>
    </div>
  `,
  styleUrl: '../_shared/ssr-lesson.scss',
})
export class LikeCounter {
  protected readonly likes = signal(0);
  protected readonly hydrated = signal(false);

  constructor() {
    afterNextRender(() => this.hydrated.set(true));
  }
}
