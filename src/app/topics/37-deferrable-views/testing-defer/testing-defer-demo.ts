import { ApplicationRef, Component, EnvironmentInjector, inject, Type } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { runLab } from '../_shared/defer-lab';
import { hmr } from '../_shared/network';
import { OrderSummary } from './order-summary';
import { StableImmediate, StableTimer, StableViewport } from './probes';

/** The component the spec tests, and what whenStable() waits for in a real app (Playthrough). */
@Component({
  imports: [CaseList, OrderSummary],
  selector: 'app-testing-defer-demo',
  styleUrl: '../_shared/defer-lesson.scss',
  templateUrl: './testing-defer-demo.html',
})
export default class TestingDeferDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly appRef = inject(ApplicationRef);

  /** Mounts a host, awaits appRef.whenStable() like fixture.whenStable(), reads the block. */
  private stable(host: Type<unknown>): Promise<string> {
    return runLab(host, this.env, async (lab) => {
      await this.appRef.whenStable();
      return `after whenStable(): ${lab.state()}`;
    });
  }

  protected readonly cases: Case[] = [
    {
      code: '@defer (on immediate), a 300 ms chunk: await appRef.whenStable()',
      run: async () => {
        const start = performance.now();
        const shown = await this.stable(StableImmediate);
        const waited = performance.now() - start >= 300;
        return `${shown} · it waited for the 300 ms chunk: ${waited}${hmr ? ' (ng serve with HMR: no chunk)' : ''}`;
      },
    },
    {
      code: '@defer (on timer(1s)): await appRef.whenStable()',
      run: () => this.stable(StableTimer),
    },
    {
      code: '@defer (on viewport), off-screen: await appRef.whenStable()',
      run: () => this.stable(StableViewport),
    },
  ];
}
