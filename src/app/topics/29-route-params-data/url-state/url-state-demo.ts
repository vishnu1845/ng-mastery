import { Component, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { inject } from '@angular/core';
import { filter } from 'rxjs';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';

/** The search page in a browser frame, with a count of history entries it added. */
@Component({
  imports: [RouterOutlet, MiniBrowser],
  selector: 'app-url-state-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './url-state-demo.html',
})
export default class UrlStateDemo {
  private readonly startLength = typeof history === 'undefined' ? 0 : history.length;
  protected readonly navigations = signal(0);
  protected readonly added = signal(0);

  constructor() {
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.navigations.update((count) => count + 1);
        this.added.set(history.length - this.startLength);
      });
  }
}
