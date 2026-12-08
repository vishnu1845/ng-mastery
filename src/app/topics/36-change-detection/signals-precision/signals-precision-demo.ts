import { ApplicationRef, Component, EnvironmentInjector, inject, viewChild } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { wait } from '../_shared/zone-app';
import { RenderTree } from './render-tree';

const NAMES = ['App', 'Panel', 'A', 'B', 'C (Eager)'];

/** Which templates run after a change, measured. */
@Component({
  imports: [CaseList, RenderTree],
  selector: 'app-signals-precision-demo',
  styleUrl: '../_shared/cd-lesson.scss',
  templateUrl: './signals-precision-demo.html',
})
export default class SignalsPrecisionDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly appRef = inject(ApplicationRef);
  private readonly live = viewChild.required(RenderTree);
  private renames = 0;
  protected readonly addOne = (count: number) => count + 1;
  protected readonly addTwo = (count: number) => count + 2;

  protected rename(): void {
    const titles = ['Team Kakashi', 'Team 7'];
    this.live().store.title.set(titles[this.renames++ % 2]);
  }

  /** Mounts the tree in this app, runs `act`, and reports how many times each template ran. */
  private tree(act: (tree: RenderTree, host: HTMLElement) => void): Promise<string> {
    return measure(
      RenderTree,
      this.env,
      async (box) => {
        await this.appRef.whenStable();
        await Promise.resolve();
        const before = box.instance.counts();
        act(box.instance, box.host);
        await wait(30);
        await this.appRef.whenStable();
        const after = box.instance.counts();
        return NAMES.map((name, i) => `${name} ${after[i] - before[i]}`).join(' · ');
      },
      { attach: true },
    );
  }

  protected readonly cases: Case[] = [
    {
      code: 'count.set(2): only Leaf A reads count (App reads parity, still "even")',
      run: () => this.tree((tree) => tree.store.count.set(2)),
    },
    {
      code: 'count.set(1): parity changes to "odd" too',
      run: () => this.tree((tree) => tree.store.count.set(1)),
    },
    {
      code: 'count.set(0): the same value it already has',
      run: () => this.tree((tree) => tree.store.count.set(0)),
    },
    {
      code: "title.set('Team Kakashi'): read by the Panel",
      run: () => this.tree((tree) => tree.store.title.set('Team Kakashi')),
    },
    {
      code: 'Click the button in Leaf B: a template event',
      run: () =>
        this.tree((_tree, host) =>
          host.querySelector<HTMLButtonElement>('app-leaf-b button')!.click(),
        ),
    },
    {
      code: "setTimeout: Leaf B's note changes, then markForCheck()",
      run: () =>
        this.tree((tree) =>
          setTimeout(() => {
            const leaf = tree.panel().b();
            leaf.note = 'timer';
            leaf.cdr.markForCheck();
          }),
        ),
    },
  ];
}
