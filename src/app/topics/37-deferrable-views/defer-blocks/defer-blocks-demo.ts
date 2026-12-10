import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { runLab } from '../_shared/defer-lab';
import { jsFiles } from '../_shared/network';
import { ProductPage } from './product-page';
import { ClickPhotos, ClickSummary, IdleStars } from './probes';
/** A product page whose reviews are deferred, and what @defer does, measured. */
@Component({
  imports: [CaseList, ProductPage],
  selector: 'app-defer-blocks-demo',
  styleUrl: '../_shared/defer-lesson.scss',
  templateUrl: './defer-blocks-demo.html',
})
export default class DeferBlocksDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: '@defer { <app-review-stars /> }: no trigger, no @placeholder',
      run: () =>
        runLab(IdleStars, this.env, async (lab) => {
          const first = lab.state();
          await lab.until('content');
          return `first render: ${first} · then: ${lab.state()} (on idle, the default) · ${jsFiles(lab.files())}`;
        }),
    },
    {
      code: '@defer (on interaction) + @placeholder: wait 300 ms, then click the placeholder',
      run: () =>
        runLab(ClickSummary, this.env, async (lab) => {
          await lab.wait(300);
          const before = `before the click: ${lab.state()}, ${jsFiles(lab.files())}`;
          lab.fire('button', 'click');
          await lab.until('content');
          return `${before} · after: ${lab.state()}, ${jsFiles(lab.files())}`;
        }),
    },
    {
      code: 'Two copies of the same block: click the first, then the second',
      run: async () => {
        const copy = () =>
          runLab(ClickPhotos, this.env, async (lab) => {
            await lab.wait(50);
            lab.fire('button', 'click');
            const right = lab.state();
            await lab.until('content');
            return `${jsFiles(lab.files())}, right after the click: ${right}`;
          });
        const first = await copy();
        const second = await copy();
        return `1st copy: ${first} · 2nd copy: ${second}`;
      },
    },
    {
      code: 'fetch(location.pathname): the HTML the server sent for this page',
      run: async () => {
        const html = await (await fetch(location.pathname)).text();
        const page = new DOMParser()
          .parseFromString(html, 'text/html')
          .querySelector('app-product-page');
        if (!page) return 'no product page in the HTML';
        const placeholder = page.textContent?.includes('Show 3 reviews') ?? false;
        const reviews = page.querySelector('app-product-reviews') !== null;
        return `the demo's block in it: @placeholder "Show 3 reviews": ${placeholder} · the reviews: ${reviews}`;
      },
    },
  ];
}
