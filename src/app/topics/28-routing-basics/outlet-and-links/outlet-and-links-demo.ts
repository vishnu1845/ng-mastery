import { afterNextRender, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, scan } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MiniBrowser } from '../_shared/mini-browser';
import { PageLog } from '../_shared/page-log';
import { inSandbox } from '../_shared/sandbox';
import { HomePage } from '../_shared/sandbox-pages';

/** A small app inside the lesson: three pages, links, and one plain href for comparison. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser, CaseList],
  selector: 'app-outlet-and-links-demo',
  styleUrl: '../_shared/routing.scss',
  templateUrl: './outlet-and-links-demo.html',
})
export default class OutletAndLinksDemo {
  protected readonly log = inject(PageLog);

  // WHEN THIS PAGE WAS LOADED: a full reload changes it, a router navigation does not
  protected readonly startedAt = signal('…');

  protected readonly navigations = toSignal(
    inject(Router).events.pipe(
      filter((event) => event instanceof NavigationEnd),
      scan((count) => count + 1, 0),
    ),
    { initialValue: 0 },
  );

  constructor() {
    this.log.reset();
    afterNextRender(() => {
      const time = new Date(performance.timeOrigin);
      this.startedAt.set(`${time.toLocaleTimeString('en-GB')}.${time.getMilliseconds()}`);
    });
  }

  protected readonly cases: Case[] = [
    {
      code: "// routes: [{ path: '', component: HomePage }]\n<router-outlet /> — where does HomePage go?",
      run: () =>
        inSandbox([{ path: '', component: HomePage }], async (box) => {
          const outlet = box.host.querySelector('router-outlet')!;
          return `<${outlet.nextElementSibling?.tagName.toLowerCase()}> next to <router-outlet>, ${outlet.children.length} elements inside it`;
        }),
    },
    {
      code: "// routes: [{ path: 'home', component: HomePage }]\nrouter.navigateByUrl('/shop')",
      run: () =>
        inSandbox([{ path: 'home', component: HomePage }], async (box) => {
          await box.go('/shop');
          return 'navigated';
        }),
    },
  ];
}
