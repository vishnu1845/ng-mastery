import { ChangeDetectionStrategy, Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../../32-template-driven-forms/_shared/mount';
import { StrategyBoard } from './strategy-board';

/** A child's line, without its run counter (the cases count runs on their own). */
const line = (box: Mounted<StrategyBoard>, id: string) =>
  box.host
    .querySelector(`[data-testid="${id}"] .line`)!
    .textContent!.replace(/ · ran \d+×/, '')
    .trim();

/** Refreshes the Eager parent, the way a tick reaches it. */
const refresh = (box: Mounted<StrategyBoard>) => box.ref.changeDetectorRef.detectChanges();

/** The same child, with no setting and with Eager, measured. */
@Component({
  imports: [CaseList, StrategyBoard],
  selector: 'app-onpush-vs-eager-demo',
  styleUrl: '../_shared/cd-lesson.scss',
  templateUrl: './onpush-vs-eager-demo.html',
})
export default class OnpushVsEagerDemo {
  private readonly env = inject(EnvironmentInjector);

  /** Mounts the board, runs `act` on the default (OnPush) child's side, refreshes the parent. */
  private board(act: (board: StrategyBoard) => void): Promise<string> {
    return measure(StrategyBoard, this.env, async (box) => {
      await box.settle();
      act(box.instance);
      refresh(box);
      return `no setting: ${line(box, 'default')}`;
    });
  }

  protected readonly cases: Case[] = [
    {
      code: 'Change a plain field in both children, refresh the parent',
      run: () =>
        measure(StrategyBoard, this.env, async (box) => {
          await box.settle();
          box.instance.changeFields();
          refresh(box);
          return `no setting: note "${box.instance.onPush().note}", screen ${line(box, 'default')} | Eager: ${line(box, 'eager')}`;
        }),
    },
    {
      code: 'Refresh the parent 3 times: ngDoCheck() calls vs template runs, per child',
      run: () =>
        measure(StrategyBoard, this.env, async (box) => {
          await box.settle();
          const [onPush, eager] = [box.instance.onPush(), box.instance.eager()];
          const start = [
            onPush.doChecks,
            onPush.renders.value,
            eager.doChecks,
            eager.renders.value,
          ];
          for (let i = 0; i < 3; i++) {
            refresh(box);
            await Promise.resolve();
          }
          return `no setting: ngDoCheck ${onPush.doChecks - start[0]}, template ${onPush.renders.value - start[1]} | Eager: ngDoCheck ${eager.doChecks - start[2]}, template ${eager.renders.value - start[3]}`;
        }),
    },
    {
      code: 'No setting: the parent mutates user.name (same object)',
      run: () =>
        this.board((board) => {
          board.user.name = 'Goku';
          board.onPush().note = 'changed';
        }),
    },
    {
      code: "No setting: the parent passes a new object, user = { name: 'Goku' }",
      run: () =>
        this.board((board) => {
          board.user = { name: 'Goku' };
          board.onPush().note = 'changed';
        }),
    },
    {
      code: 'No setting: change the field, then click a button inside the child',
      run: () =>
        measure(StrategyBoard, this.env, async (box) => {
          await box.settle();
          box.host.querySelector<HTMLButtonElement>('[data-testid="default"] button')!.click();
          refresh(box);
          return `no setting: ${line(box, 'default')}`;
        }),
    },
    {
      code: "No setting: change the field and set a signal it reads, status.set('done')",
      run: () =>
        this.board((board) => {
          board.onPush().note = 'changed';
          board.onPush().status.set('done');
        }),
    },
    {
      code: 'No setting: change the field, then cdr.markForCheck()',
      run: () =>
        this.board((board) => {
          board.onPush().note = 'changed';
          board.onPush().cdr.markForCheck();
        }),
    },
    {
      code: 'An Eager grandchild inside a no-setting (OnPush) parent: change its field, refresh',
      run: () =>
        measure(StrategyBoard, this.env, async (box) => {
          await box.settle();
          box.instance.nested().grandchild().note = 'changed';
          refresh(box);
          const text = box.host.querySelector('[data-testid="nested"] .line')!.textContent!.trim();
          return `screen ${text}`;
        }),
    },
    {
      code: 'ChangeDetectionStrategy.Default === ChangeDetectionStrategy.Eager',
      run: () =>
        `${ChangeDetectionStrategy.Default === ChangeDetectionStrategy.Eager} · OnPush is ${ChangeDetectionStrategy.OnPush}, Eager is ${ChangeDetectionStrategy.Eager}`,
    },
  ];
}
