import { ApplicationRef, Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../../32-template-driven-forms/_shared/mount';
import { wait } from '../_shared/zone-app';
import { Triggers } from './triggers';

const text = (box: Mounted<Triggers>, id: string) =>
  box.host.querySelector(`[data-testid="${id}"]`)!.textContent!.trim();

/** What starts change detection in a zoneless app, measured. */
@Component({
  imports: [CaseList, Triggers],
  selector: 'app-how-it-works-demo',
  styleUrl: '../_shared/cd-lesson.scss',
  templateUrl: './how-it-works-demo.html',
})
export default class HowItWorksDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly appRef = inject(ApplicationRef);

  /** Mounts the component in this app, lets it settle, runs `act`, waits, reports. */
  private run(
    act: (box: Mounted<Triggers>) => void,
    read: (box: Mounted<Triggers>, ticks: number) => string,
  ): Promise<string> {
    return measure(
      Triggers,
      this.env,
      async (box) => {
        await wait(20);
        const before = box.instance.ticks;
        act(box);
        await wait(50);
        return read(box, box.instance.ticks - before);
      },
      { attach: true },
    );
  }

  protected readonly cases: Case[] = [
    {
      code: 'signal.update(): read the screen at once, after a microtask, after appRef.whenStable()',
      run: () =>
        measure(
          Triggers,
          this.env,
          async (box) => {
            await wait(20);
            box.instance.setSignal();
            const atOnce = text(box, 'signal');
            await Promise.resolve();
            const microtask = text(box, 'signal');
            await this.appRef.whenStable();
            return `at once ${atOnce} · after a microtask ${microtask} · when stable ${text(box, 'signal')}`;
          },
          { attach: true },
        ),
    },
    {
      code: 'signal.update() three times in a row',
      run: () =>
        this.run(
          (box) => {
            box.instance.setSignal();
            box.instance.setSignal();
            box.instance.setSignal();
          },
          (box, ticks) => `screen ${text(box, 'signal')} · ticks ${ticks}`,
        ),
    },
    {
      code: 'setTimeout(() => this.field++): a plain field, from a timer',
      run: () =>
        this.run(
          (box) => box.instance.fieldLater(),
          (box, ticks) =>
            `field ${box.instance.fromField} · screen ${text(box, 'field')} · ticks ${ticks}`,
        ),
    },
    {
      code: '(click)="fieldNow()": a plain field, from a template event',
      run: () =>
        this.run(
          (box) => box.host.querySelectorAll('button')[2].click(),
          (box, ticks) =>
            `field ${box.instance.fromField} · screen ${text(box, 'field')} · ticks ${ticks}`,
        ),
    },
    {
      code: 'subject.next(1) with {{ stream | async }}',
      run: () =>
        this.run(
          (box) => box.instance.emit(),
          (box, ticks) => `screen ${text(box, 'stream')} · ticks ${ticks}`,
        ),
    },
    {
      code: 'signal.update(), then appRef.tick(): read the screen on the next line',
      run: () =>
        measure(
          Triggers,
          this.env,
          (box) => {
            box.instance.setSignal();
            this.appRef.tick();
            return `screen ${text(box, 'signal')}: tick() updates the screen at once`;
          },
          { attach: true },
        ),
    },
  ];
}
