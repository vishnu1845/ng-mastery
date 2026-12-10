import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { runLab } from '../_shared/defer-lab';
import { LoadedNote } from './loaded-note';
import {
  EitherHost,
  HoverHost,
  IdleHost,
  ImmediateHost,
  InteractionHost,
  MarginHost,
  OutsideHost,
  TimerHost,
  ViewportHost,
  WhenHost,
} from './probes';
import { TriggerBoard } from './trigger-board';

/** Every @defer trigger: what fires it, measured. */
@Component({
  imports: [CaseList, LoadedNote, TriggerBoard],
  selector: 'app-triggers-demo',
  styleUrl: '../_shared/defer-lesson.scss',
  templateUrl: './triggers-demo.html',
})
export default class TriggersDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: 'on idle: requestIdleCallback() fires',
      run: () =>
        runLab(IdleHost, this.env, async (lab) => {
          await lab.until('content');
          return `${lab.states()} · requestIdleCallback in this browser: ${typeof requestIdleCallback === 'function'}`;
        }),
    },
    {
      code: 'on immediate, no @loading block',
      run: () =>
        runLab(ImmediateHost, this.env, async (lab) => {
          await lab.until('content');
          return lab.states();
        }),
    },
    {
      code: 'on timer(500ms): read at 300 ms, then wait',
      run: () =>
        runLab(TimerHost, this.env, async (lab) => {
          await lab.wait(300);
          const early = lab.state();
          await lab.until('content');
          return `at 300 ms: ${early} · content at ≥ 500 ms: ${lab.shownAt('content') >= 500}`;
        }),
    },
    {
      code: 'on interaction: mouseenter, then keydown on the placeholder',
      run: () =>
        runLab(InteractionHost, this.env, async (lab) => {
          await lab.wait(50);
          lab.fire('button', 'mouseenter');
          await lab.wait(100);
          const hovered = lab.state();
          lab.fire('button', 'keydown');
          await lab.until('content');
          return `after mouseenter: ${hovered} · after keydown: ${lab.state()}`;
        }),
    },
    {
      code: 'on hover: click, then focusin (a keyboard user tabs to it)',
      run: () =>
        runLab(HoverHost, this.env, async (lab) => {
          await lab.wait(50);
          lab.fire('button', 'click');
          await lab.wait(100);
          const clicked = lab.state();
          lab.fire('button', 'focusin');
          await lab.until('content');
          return `after click: ${clicked} · after focusin: ${lab.state()}`;
        }),
    },
    {
      code: 'on viewport: 300 px below the fold, then moved into view',
      run: () =>
        runLab(
          ViewportHost,
          this.env,
          async (lab) => {
            await lab.wait(500);
            const below = lab.state();
            lab.move('in-view');
            await lab.until('content');
            return `below the fold for 500 ms: ${below} · in view: ${lab.state()}`;
          },
          'below-fold',
        ),
    },
    {
      code: "on viewport({ rootMargin: '400px' }): 300 px below the fold, never moved",
      run: () =>
        runLab(
          MarginHost,
          this.env,
          async (lab) => {
            await lab.until('content', 1500);
            return `after waiting: ${lab.state()}`;
          },
          'below-fold',
        ),
    },
    {
      code: 'when ready(): false, then true, then false again',
      run: () =>
        runLab(WhenHost, this.env, async (lab) => {
          await lab.wait(100);
          const off = lab.state();
          lab.instance.ready.set(true);
          await lab.until('content');
          const on = lab.state();
          lab.instance.ready.set(false);
          await lab.wait(100);
          return `false: ${off} · true: ${on} · false again: ${lab.state()}`;
        }),
    },
    {
      code: 'on interaction; on timer(800ms): nobody clicks',
      run: () =>
        runLab(EitherHost, this.env, async (lab) => {
          await lab.until('content');
          return `${lab.states()} · content at ≥ 800 ms: ${lab.shownAt('content') >= 800}`;
        }),
    },
    {
      code: 'on interaction(opener): click a button outside the block',
      run: () =>
        runLab(OutsideHost, this.env, async (lab) => {
          await lab.wait(50);
          lab.fire('.opener', 'click');
          await lab.until('content');
          return lab.states();
        }),
    },
  ];
}
