import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  RouteConfigLoadEnd,
  RouteConfigLoadStart,
  Router,
  RouterLink,
  RouterOutlet,
} from '@angular/router';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';
import { ChunkMeter } from '../_shared/chunk-meter';

/** loadChildren: a whole area (routes and pages) in one lazily loaded file. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser, ChunkMeter],
  selector: 'app-load-children-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './load-children-demo.html',
})
export default class LoadChildrenDemo {
  // THE ROUTER'S LAZY-LOAD EVENTS: only for loadChildren
  protected readonly loads = signal<string[]>([]);

  constructor() {
    inject(Router)
      .events.pipe(takeUntilDestroyed())
      .subscribe((event) => {
        if (event instanceof RouteConfigLoadStart || event instanceof RouteConfigLoadEnd) {
          const name =
            event instanceof RouteConfigLoadStart ? 'RouteConfigLoadStart' : 'RouteConfigLoadEnd';
          this.loads.update((list) => [...list, `${name} (path: '${event.route.path}')`]);
        }
      });
  }
}
