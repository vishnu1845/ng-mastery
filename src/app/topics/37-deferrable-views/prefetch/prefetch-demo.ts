import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { runLab } from '../_shared/defer-lab';
import { jsFiles } from '../_shared/network';
import {
  EarlyClick,
  HoverPrefetch,
  IdlePrefetch,
  NoPrefetch,
  PlainCheckout,
  PrefetchedCheckout,
  WhenPrefetch,
} from './probes';
import { PostComments } from './post-comments';

/** prefetch: download early, render later. Measured. */
@Component({
  imports: [CaseList, PostComments],
  selector: 'app-prefetch-demo',
  styleUrl: '../_shared/defer-lesson.scss',
  templateUrl: './prefetch-demo.html',
})
export default class PrefetchDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: 'on interaction, no prefetch, a 600 ms chunk: wait 1 s, then click',
      run: () =>
        runLab(NoPrefetch, this.env, async (lab) => {
          await lab.wait(1000);
          const before = jsFiles(lab.files());
          lab.fire('button', 'click');
          await lab.until('content');
          return `before the click: ${before} · after it: ${lab.states()}`;
        }),
    },
    {
      code: 'on interaction; prefetch on idle, a 600 ms chunk: wait 1.5 s, then click',
      run: () =>
        runLab(IdlePrefetch, this.env, async (lab) => {
          await lab.wait(1500);
          const before = jsFiles(lab.files());
          lab.fire('button', 'click');
          const right = lab.state();
          await lab.until('content');
          return `before the click: ${before} · right after the click: ${right} · ${lab.states()}`;
        }),
    },
    {
      code: 'on interaction; prefetch on hover: hover, wait 1 s, then click',
      run: () =>
        runLab(HoverPrefetch, this.env, async (lab) => {
          await lab.wait(50);
          lab.fire('button', 'mouseenter');
          await lab.wait(1000);
          const hovered = `${lab.state()}, ${jsFiles(lab.files())}`;
          lab.fire('button', 'click');
          await lab.until('content');
          return `after the hover: ${hovered} · after the click: ${lab.states()}`;
        }),
    },
    {
      code: 'on interaction; prefetch when likely(): set likely to true, wait 1 s',
      run: () =>
        runLab(WhenPrefetch, this.env, async (lab) => {
          await lab.wait(300);
          const before = jsFiles(lab.files());
          lab.instance.likely.set(true);
          await lab.wait(1000);
          return `false: ${before} · true: ${jsFiles(lab.files())}, the block still shows: ${lab.state()}`;
        }),
    },
    {
      code: 'prefetch on immediate, an 800 ms chunk: click at 200 ms, while it downloads',
      run: () =>
        runLab(EarlyClick, this.env, async (lab) => {
          await lab.wait(200);
          lab.fire('button', 'click');
          await lab.until('content');
          return `${lab.states()} · ${jsFiles(lab.files())} in all: the click waited for the same download`;
        }),
    },
    {
      code: "A service: injectAsync(() => import('./price-formatter'), { prefetch: onIdle })",
      run: () =>
        runLab(PrefetchedCheckout, this.env, async (lab) => {
          await lab.wait(1000);
          const before = jsFiles(lab.files(), false);
          const formatter = await lab.instance.formatter();
          return `after idle, before any call: ${before} · first call: ${formatter.format(1299)}, ${jsFiles(lab.files(), false)} in all`;
        }),
    },
    {
      code: "injectAsync(() => import('./tax-calculator')), no prefetch",
      run: () =>
        runLab(PlainCheckout, this.env, async (lab) => {
          await lab.wait(1000);
          const before = jsFiles(lab.files(), false);
          const tax = await lab.instance.tax();
          return `before any call: ${before} · first call: ${tax.withTax(100)}, ${jsFiles(lab.files(), false)} in all`;
        }),
    },
  ];
}
