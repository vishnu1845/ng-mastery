import { Component, EnvironmentInjector, inject, Type } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { runLab } from '../_shared/defer-lab';
import { DownloadList } from '../_shared/download-list';
import { hmr, jsFiles } from '../_shared/network';
import {
  AlsoOutside,
  FromModule,
  ImportedElsewhere,
  InClass,
  InsideOnly,
  Nested,
  ThreeDeps,
} from './probes';
import { StockBanner } from './stock-banner';

/** Which dependencies of a @defer block really end up in a separate chunk? Counted. */
@Component({
  imports: [CaseList, DownloadList, StockBanner],
  selector: 'app-what-gets-deferred-demo',
  styleUrl: '../_shared/defer-lesson.scss',
  templateUrl: './what-gets-deferred-demo.html',
})
export default class WhatGetsDeferredDemo {
  private readonly env = inject(EnvironmentInjector);

  /**
   * Mounts a host, clicks its placeholder, counts the JS files that came with the click and
   * checks whether the component's own code (its template text) is in them.
   */
  private click(host: Type<unknown>, text: string, shows = 'content'): Promise<string> {
    return runLab(host, this.env, async (lab) => {
      await lab.wait(50);
      lab.fire('[data-state="placeholder"]', 'click');
      await lab.until(shows);
      const urls = lab.fileUrls();
      const sources = await Promise.all(urls.map((url) => fetch(url).then((r) => r.text())));
      const inside = urls.length
        ? ` · "${text}" is in it: ${sources.some((js) => js.includes(text))}`
        : '';
      return `the click downloaded ${jsFiles(urls.length)}${inside}`;
    });
  }

  protected readonly cases: Case[] = [
    {
      code: '<app-sales-chart>: used only inside the block',
      run: () => this.click(InsideOnly, 'Sales this week'),
    },
    {
      code: '<app-mini-map>: also used outside the block, in the same template',
      run: () => this.click(AlsoOutside, 'Store map', 'content + content'),
    },
    {
      code: '<app-price-tag>: also read in the class: viewChild(PriceTag)',
      run: () => this.click(InClass, '$1,299'),
    },
    {
      code: '<app-stock-badge>: only in this block, but an eager file (stock-banner.ts) imports it',
      run: () => this.click(ImportedElsewhere, 'In stock'),
    },
    {
      code: '<app-deal-card appGlow [label]="\'half price\' | shout" />: three files, one block',
      run: () => this.click(ThreeDeps, 'toUpperCase'),
    },
    {
      code: 'Nested: <app-review-list> has its own @defer. Click the outer, then the inner',
      run: () =>
        runLab(Nested, this.env, async (lab) => {
          await lab.wait(50);
          lab.fire('[data-state="placeholder"]', 'click');
          await lab.until('content + placeholder');
          const outer = jsFiles(lab.files());
          await lab.wait(50);
          lab.fire('.replies', 'click');
          await lab.until('content + content');
          return `outer click: ${outer} · inner click: ${jsFiles(lab.files())} in all`;
        }),
    },
    {
      code: '<app-legacy-rating>: declared in an NgModule (standalone: false)',
      run: () => this.click(FromModule, 'Rating: 4.8'),
    },
    {
      code: 'This build: are @defer dependencies split at all?',
      run: () =>
        hmr
          ? 'ng serve with HMR: no, every @defer dependency is imported eagerly (see the console)'
          : 'yes: a production build splits them into chunks',
    },
  ];
}
