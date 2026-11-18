import {
  afterNextRender,
  ApplicationRef,
  Component,
  ElementRef,
  signal,
  viewChild,
  inject,
} from '@angular/core';
import { LIKE_BADGE_TAG, registerLikeBadge } from './register';

const NAMES = ['Nezuko', 'Killua', 'Erza', 'Edward', 'Sakura'];

/** Uses the custom element with plain DOM code only. No Angular template knows the tag. */
@Component({
  selector: 'app-angular-elements-demo',
  styleUrl: './angular-elements-demo.scss',
  templateUrl: './angular-elements-demo.html',
})
export default class AngularElementsDemo {
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  protected readonly events = signal<string[]>([]);
  protected readonly count = signal(0);
  protected readonly ready = signal(false);
  private turn = 0;

  constructor() {
    // The app's root injector: the element must not depend on this lesson staying open
    const injector = inject(ApplicationRef).injector;
    afterNextRender(() => {
      registerLikeBadge(injector);
      this.ready.set(true);
    });
  }

  // PLAIN DOM: the same code would work on a page with no Angular at all
  protected add(): void {
    const badge = document.createElement(LIKE_BADGE_TAG);
    badge.setAttribute('name', NAMES[this.turn++ % NAMES.length]);
    badge.setAttribute('start-likes', '3');
    badge.addEventListener('liked', (event) => {
      const total = (event as CustomEvent<number>).detail;
      this.events.update((events) => [`${badge.getAttribute('name')} liked: ${total}`, ...events]);
    });
    this.stage().nativeElement.appendChild(badge);
    this.recount();
  }

  protected renameFirst(): void {
    this.first()?.setAttribute('name', 'Tanjiro');
  }

  // A property works too: inputs are also element properties
  protected setPropertyOnFirst(): void {
    const first = this.first() as (HTMLElement & { startLikes?: number }) | null;
    if (first) first.startLikes = 100;
  }

  protected removeFirst(): void {
    this.first()?.remove();
    this.recount();
  }

  private first(): HTMLElement | null {
    return this.stage().nativeElement.querySelector(LIKE_BADGE_TAG);
  }

  private recount(): void {
    this.count.set(this.stage().nativeElement.querySelectorAll(LIKE_BADGE_TAG).length);
  }
}
