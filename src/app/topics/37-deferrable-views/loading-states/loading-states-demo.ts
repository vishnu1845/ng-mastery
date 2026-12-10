import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { runLab } from '../_shared/defer-lab';
import { hmr, jsFiles } from '../_shared/network';
import {
  LateLoading,
  PlainLoading,
  RetryError,
  SteadyLoading,
  SteadyPlaceholder,
  WithError,
  WithoutError,
} from './probes';
import { TeamDashboard } from './team-dashboard';

/** With HMR the chunk is part of the page: there is nothing to wait for. */
const onServe = hmr ? ' (ng serve with HMR: no chunk to wait for)' : '';

/** The NG code in what the ErrorHandler printed, or "nothing". */
function printedCode(logged: unknown[][]): string {
  const text = logged.flat().map((arg) => (arg instanceof Error ? arg.message : String(arg)));
  return text.join(' ').match(/NG0\d+/)?.[0] ?? 'nothing';
}

/** @placeholder, @loading and @error, with their timing options, measured. */
@Component({
  imports: [CaseList, TeamDashboard],
  selector: 'app-loading-states-demo',
  styleUrl: '../_shared/defer-lesson.scss',
  templateUrl: './loading-states-demo.html',
})
export default class LoadingStatesDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: '@defer (on immediate) + @placeholder + @loading, a 400 ms chunk',
      run: () =>
        runLab(PlainLoading, this.env, async (lab) => {
          await lab.until('content');
          return `${lab.states()} · @placeholder shown: ${lab.shownAt('placeholder') >= 0}${onServe}`;
        }),
    },
    {
      code: '@loading (after 500ms), a 50 ms chunk',
      run: () =>
        runLab(LateLoading, this.env, async (lab) => {
          await lab.until('content');
          return `${lab.states()} · @loading shown: ${lab.shownAt('loading') >= 0}`;
        }),
    },
    {
      code: '@loading (after 100ms; minimum 1s), a 300 ms chunk',
      run: () =>
        runLab(SteadyLoading, this.env, async (lab) => {
          await lab.until('content');
          const appeared = lab.shownAt('loading');
          const lasted = lab.shownFor('loading');
          return `${lab.states()} · appeared at ≥ 100 ms: ${appeared >= 100} · stayed ≥ 1000 ms: ${lasted >= 1000}${onServe}`;
        }),
    },
    {
      code: '@placeholder (minimum 1s), a fast chunk',
      run: () =>
        runLab(SteadyPlaceholder, this.env, async (lab) => {
          await lab.until('content');
          return `${lab.states()} · placeholder stayed ≥ 1000 ms: ${lab.shownFor('placeholder') >= 1000}`;
        }),
    },
    {
      code: 'A chunk that fails to load, with @error',
      run: () =>
        runLab(WithError, this.env, async (lab) => {
          await lab.until('error', 2000);
          return `${lab.states()}${onServe}`;
        }),
    },
    {
      code: 'A failed block, then a second copy of it: is the download tried again?',
      run: async () => {
        const first = await runLab(RetryError, this.env, async (lab) => {
          await lab.until('error', 2000);
          return lab.states();
        });
        return runLab(RetryError, this.env, async (lab) => {
          await lab.wait(300);
          return `1st copy: ${first} · 2nd copy: ${lab.states()}, ${jsFiles(lab.files(), false)}${onServe}`;
        });
      },
    },
    {
      code: 'The same failing chunk, no @error block: what does the ErrorHandler print?',
      run: async () => {
        const logged: unknown[][] = [];
        const print = console.error;
        console.error = (...args: unknown[]) => logged.push(args);
        try {
          return await runLab(WithoutError, this.env, async (lab) => {
            await lab.wait(1000);
            return `printed: ${printedCode(logged)} · the block shows: ${lab.state()}${onServe}`;
          });
        } finally {
          console.error = print;
        }
      },
    },
  ];
}
