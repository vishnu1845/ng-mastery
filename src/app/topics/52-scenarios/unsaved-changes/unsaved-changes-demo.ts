import {
  afterNextRender,
  ApplicationRef,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inSandbox, Sandbox, sandbox } from '../../28-routing-basics/_shared/sandbox';
import { requests, scenarioProviders, ScenarioServer, until } from '../_shared/scenario-api';
import { EDITOR_ROUTES } from './profile-editor';
import { ConfirmLeave } from './unsaved-changes-guard';

interface Editor {
  box: Sandbox;
  confirm: ConfirmLeave;
  server: ScenarioServer;
  settle(): Promise<void>;
  typeName(name: string): Promise<void>;
  /** Starts leaving for "/", waits until it is done or the question shows. `navigation` ends later. */
  leave(): Promise<{ navigation: Promise<boolean> }>;
}

@Component({
  selector: 'app-unsaved-changes-demo',
  imports: [CaseList],
  templateUrl: './unsaved-changes-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class UnsavedChangesDemo {
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  protected readonly address = signal('/');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(async () => {
      const box = await sandbox(EDITOR_ROUTES, { providers: scenarioProviders({ delay: 400 }) });
      this.stage().nativeElement.append(box.host);
      const events = box.router.events
        .pipe(filter((event) => event instanceof NavigationEnd))
        .subscribe(() => this.address.set(box.router.url));
      destroyRef.onDestroy(() => {
        events.unsubscribe();
        box.destroy();
      });
    });
  }

  /** The editor app at /profile, in a fresh sandbox with its own backend. */
  private editor(run: (editor: Editor) => Promise<string>): Promise<string> {
    return inSandbox(
      EDITOR_ROUTES,
      async (box) => {
        await box.go('/profile');
        const confirm = box.injector.get(ConfirmLeave);
        const settle = () => box.injector.get(ApplicationRef).whenStable();
        return run({
          box,
          confirm,
          server: box.injector.get(ScenarioServer),
          settle,
          async typeName(name) {
            const input = box.host.querySelector<HTMLInputElement>('#profile-name')!;
            input.value = name;
            input.dispatchEvent(new Event('input'));
            await settle();
          },
          async leave() {
            const going = box.router.navigateByUrl('/');
            let done = false;
            void going.then(() => (done = true));
            await until(() => done || confirm.question() !== null);
            return { navigation: going };
          },
        });
      },
      { providers: scenarioProviders() },
    );
  }

  protected readonly cases: Case[] = [
    {
      code: 'Open /profile, leave without typing',
      run: () =>
        this.editor(async ({ box, confirm, leave }) => {
          await (
            await leave()
          ).navigation;
          return `URL: ${box.router.url} · asked: ${confirm.question() !== null}`;
        }),
    },
    {
      code: "Type a new name, leave, click 'Stay'",
      run: () =>
        this.editor(async ({ box, confirm, typeName, leave }) => {
          await typeName('Naruto the Hokage');
          const { navigation: going } = await leave();
          const asked = confirm.question();
          confirm.reply(false);
          const result = await going;
          const name = box.host.querySelector<HTMLInputElement>('#profile-name')!.value;
          return `asked: ${asked} · navigation result: ${result} · URL: ${box.router.url} · name kept: ${name}`;
        }),
    },
    {
      code: "Type a new name, leave, click 'Leave'",
      run: () =>
        this.editor(async ({ box, confirm, typeName, leave }) => {
          await typeName('Naruto the Hokage');
          const { navigation: going } = await leave();
          confirm.reply(true);
          return `navigation result: ${await going} · URL: ${box.router.url}`;
        }),
    },
    {
      code: 'Type a new name, Save, then leave',
      run: () =>
        this.editor(async ({ box, confirm, server, settle, typeName, leave }) => {
          await typeName('Naruto the Hokage');
          box.host.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
          await until(() => box.host.querySelector('.state')?.textContent?.trim() === 'All saved');
          await settle();
          const { navigation: going } = await leave();
          const asked = confirm.question() !== null;
          await going;
          return `URL: ${box.router.url} · asked: ${asked} · ${requests(server)}`;
        }),
    },
    {
      code: 'Type a new name, then close the tab (a beforeunload event)',
      run: () =>
        this.editor(async ({ typeName }) => {
          const unload = () => {
            const event = new Event('beforeunload', { cancelable: true });
            window.dispatchEvent(event);
            return event.defaultPrevented;
          };
          const clean = unload();
          await typeName('Naruto the Hokage');
          return `before typing: defaultPrevented ${clean} · after typing: defaultPrevented ${unload()}`;
        }),
    },
  ];
}
