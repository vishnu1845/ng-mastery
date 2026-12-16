import { Component, EnvironmentInjector, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../../32-template-driven-forms/_shared/mount';
import { errorText, requests, ScenarioApi, withApi } from '../_shared/scenario-api';
import { Todo, TodoApi } from './todo-api';
import { TodoCrud } from './todo-crud';

/** The same list tracked by the object instead of its id, to compare DOM reuse. */
@Component({
  selector: 'app-track-by-object',
  template: `<ul>
    @for (todo of todos(); track todo) {
      <li>{{ todo.title }}</li>
    }
  </ul>`,
})
class TrackByObject {
  readonly todos = signal<Todo[]>([
    { id: 1, title: 'Revise switchMap vs exhaustMap', done: true },
    { id: 2, title: 'Build a CRUD form with FormArray', done: false },
  ]);
}

const onScreen = (host: HTMLElement) => host.querySelectorAll('li[data-id]').length;

@Component({
  selector: 'app-crud-app-demo',
  imports: [CaseList, TodoCrud],
  templateUrl: './crud-app-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class CrudAppDemo {
  private readonly env = inject(EnvironmentInjector);

  /** A fresh backend and a fresh todo screen, loaded and rendered. */
  private screen<R>(run: (box: Mounted<TodoCrud>, api: ScenarioApi) => Promise<R>): Promise<R> {
    return withApi(this.env, { providers: [TodoApi] }, (api) =>
      measure(TodoCrud, api.injector, async (box) => {
        await box.instance.load();
        box.ref.changeDetectorRef.detectChanges();
        return run(box, api);
      }),
    );
  }

  protected readonly cases: Case[] = [
    {
      code: 'load(): GET the list once and keep it in a signal',
      run: () =>
        this.screen(
          async (box, api) => `${onScreen(box.host)} todos on screen · ${requests(api.server)}`,
        ),
    },
    {
      code: "add() with 'Learn signals': POST, then add the server's row to the list",
      run: () =>
        this.screen(async (box, api) => {
          box.instance.draft.set('Learn signals');
          await box.instance.add();
          box.ref.changeDetectorRef.detectChanges();
          const added = box.instance.todos().at(-1)!;
          return `new id ${added.id} · ${onScreen(box.host)} on screen · ${requests(api.server)}`;
        }),
    },
    {
      code: 'toggle(todo 2): PATCH only the field that changed',
      run: () =>
        this.screen(async (box, api) => {
          await box.instance.toggle(box.instance.todos()[1]);
          box.ref.changeDetectorRef.detectChanges();
          const box2 = box.host.querySelector<HTMLInputElement>('li[data-id="2"] input')!;
          return `${api.server.log.at(-1)} → checked: ${box2.checked} · ${box.host.querySelector('.left')!.textContent!.trim()}`;
        }),
    },
    {
      code: 'remove(todo 1): DELETE, then filter it out of the signal',
      run: () =>
        this.screen(async (box, api) => {
          await box.instance.remove(box.instance.todos()[0]);
          box.ref.changeDetectorRef.detectChanges();
          let after = '';
          try {
            await firstValueFrom(api.http.get('api/todos/1'));
          } catch (error) {
            after = errorText(error);
          }
          return `${api.server.log[1]} → ${onScreen(box.host)} on screen · GET api/todos/1 now: ${after}`;
        }),
    },
    {
      code: 'Delete a row another tab already deleted',
      run: () =>
        this.screen(async (box, api) => {
          await firstValueFrom(api.http.delete('api/todos/1'));
          await box.instance.remove(box.instance.todos()[0]);
          box.ref.changeDetectorRef.detectChanges();
          return `error on screen: ${box.host.querySelector('.error')?.textContent?.trim()} · still ${onScreen(box.host)} on screen`;
        }),
    },
    {
      code: 'A double click: add() twice at once',
      run: () =>
        this.screen(async (box, api) => {
          box.instance.draft.set('Learn signals');
          await Promise.all([box.instance.add(), box.instance.add()]);
          box.ref.changeDetectorRef.detectChanges();
          const posts = api.server.log.filter((line) => line.startsWith('POST')).length;
          return `POST requests: ${posts} · ${onScreen(box.host)} on screen`;
        }),
    },
    {
      code: 'After toggle() swaps in the new object: track todo.id vs track todo',
      run: async () => {
        const byId = await this.screen(async (box) => {
          const before = box.host.querySelector('li[data-id="2"]');
          await box.instance.toggle(box.instance.todos()[1]);
          box.ref.changeDetectorRef.detectChanges();
          return before === box.host.querySelector('li[data-id="2"]');
        });
        const byObject = await measure(TrackByObject, this.env, (box) => {
          const before = box.host.querySelectorAll('li')[1];
          box.instance.todos.update((list) => [list[0], { ...list[1], done: true }]);
          box.ref.changeDetectorRef.detectChanges();
          return before === box.host.querySelectorAll('li')[1];
        });
        return `track todo.id: same <li> ${byId} · track todo: same <li> ${byObject}`;
      },
    },
  ];
}
