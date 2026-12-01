import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink, RouterOutlet, Scroll } from '@angular/router';
import { filter } from 'rxjs';

/** Links to #sections of a page, and what the router does with the scroll position. */
@Component({
  imports: [RouterLink, RouterOutlet],
  selector: 'app-scroll-fragments-demo',
  styleUrl: './scroll-fragments-demo.scss',
  templateUrl: './scroll-fragments-demo.html',
})
export default class ScrollFragmentsDemo {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly sections = ['Intro', 'Pricing', 'FAQ'];

  // THE SCROLL EVENT: what the router decided to do after each navigation
  protected readonly lastScroll = signal('none yet');

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof Scroll),
        takeUntilDestroyed(),
      )
      .subscribe((event) => {
        // let the router scroll first, then read where the page is
        setTimeout(() => {
          // the same order the router uses: a saved position first, then the anchor, then the top
          const what = event.position
            ? `restore y ${Math.round(event.position[1])}`
            : event.anchor
              ? `anchor "#${event.anchor}"`
              : 'top of the page';
          this.lastScroll.set(`${what} · window.scrollY ${Math.round(scrollY)}`);
        }, 100);
      });
  }

  protected goTo(section: string): void {
    this.router.navigate([], { relativeTo: this.route, fragment: section.toLowerCase() });
  }
}
