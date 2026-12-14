import { ApplicationRef, Component, inject, Injector, PendingTasks, signal } from '@angular/core';
import { pendingUntilEvent } from '@angular/core/rxjs-interop';
import { RouterOutlet } from '@angular/router';
import { firstValueFrom, timer } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { serverPage, textOf } from '../_shared/server-html';

const REPORT = '/ssr-hydration/pending-tasks/report';
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** PendingTasks, measured: what keeps the app unstable, and what the server waits for. */
@Component({
  imports: [CaseList, RouterOutlet],
  selector: 'app-pending-tasks-demo',
  styleUrl: '../_shared/ssr-lesson.scss',
  templateUrl: './pending-tasks-demo.html',
})
export default class PendingTasksDemo {
  private readonly appRef = inject(ApplicationRef);
  private readonly tasks = inject(PendingTasks);
  private readonly injector = inject(Injector);
  protected readonly log = signal<string[]>([]);
  protected readonly holding = signal(false);
  private removeTask: (() => void) | null = null;

  /** Is the app stable right now? (isStable replays its current value.) */
  private stable(): Promise<boolean> {
    return firstValueFrom(this.appRef.isStable);
  }

  /** Does whenStable() resolve within the time? */
  private async settlesWithin(ms: number): Promise<boolean> {
    return Promise.race([this.appRef.whenStable().then(() => true), wait(ms).then(() => false)]);
  }

  // LIVE: hold the app unstable by hand
  protected async toggle(): Promise<void> {
    if (this.removeTask) {
      this.removeTask();
      this.removeTask = null;
    } else {
      await this.appRef.whenStable();
      this.removeTask = this.tasks.add();
    }
    this.holding.set(this.removeTask !== null);
    await wait(0);
    const line = `${this.removeTask ? 'task added' : 'task removed'} → isStable: ${await this.stable()}`;
    this.log.update((log) => [...log.slice(-4), line]);
  }

  protected readonly cases: Case[] = [
    {
      code: `fetch('${REPORT}'): what the server waited for`,
      run: async () => {
        const page = await serverPage(REPORT);
        return `setTimeout: "${textOf(page, '[data-testid=plain]')}" · pendingTasks.run: "${textOf(page, '[data-testid=tracked]')}" · httpResource: "${textOf(page, '[data-testid=http]')}"`;
      },
    },
    {
      code: 'const remove = pendingTasks.add(); … remove()',
      run: async () => {
        await this.appRef.whenStable();
        const remove = this.tasks.add();
        const during = await this.stable();
        remove();
        await this.appRef.whenStable();
        return `isStable while the task is open: ${during} · after remove(): ${await this.stable()}`;
      },
    },
    {
      code: 'pendingTasks.run(async () => { await 200 ms })',
      run: async () => {
        await this.appRef.whenStable();
        const started = performance.now();
        this.tasks.run(() => wait(200));
        const during = await this.stable();
        await this.appRef.whenStable();
        const ms = performance.now() - started;
        return `isStable right after: ${during} · whenStable() resolved after the function: ${ms >= 190}`;
      },
    },
    {
      code: 'timer(200).pipe(pendingUntilEvent()).subscribe()',
      run: async () => {
        await this.appRef.whenStable();
        timer(200).pipe(pendingUntilEvent(this.injector)).subscribe();
        const during = await this.stable();
        await wait(250);
        return `isStable before it emits: ${during} · after: ${await this.stable()}`;
      },
    },
    {
      code: 'pendingTasks.add() and never remove(): does whenStable() resolve in 500 ms?',
      run: async () => {
        await this.appRef.whenStable();
        const remove = this.tasks.add();
        const settled = await this.settlesWithin(500);
        remove();
        return `${settled} · the server would wait for it until its own timeout`;
      },
    },
  ];
}
