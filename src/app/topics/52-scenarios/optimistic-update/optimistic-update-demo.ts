import { Component, EnvironmentInjector, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { wait } from '../../36-change-detection/_shared/zone-app';
import { requests, ScenarioApi, withApi } from '../_shared/scenario-api';
import { Todo, TodoApi } from '../crud-app/todo-api';
import { TodoCrud } from '../crud-app/todo-crud';
import { OptimisticTodos } from './optimistic-todos';

const done = (todos: Todo[], id: number) => todos.find((todo) => todo.id === id)?.done;

@Component({
  selector: 'app-optimistic-update-demo',
  imports: [CaseList, OptimisticTodos],
  templateUrl: './optimistic-update-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class OptimisticUpdateDemo {
  private readonly env = inject(EnvironmentInjector);

  /** The optimistic list on a fresh backend whose answers take 200 ms. */
  private optimistic(
    run: (list: OptimisticTodos, api: ScenarioApi) => Promise<string>,
  ): Promise<string> {
    return withApi(this.env, { delay: 200 }, (api) =>
      measure(OptimisticTodos, api.injector, async (box) => {
        await box.instance.load();
        return run(box.instance, api);
      }),
    );
  }

  protected readonly cases: Case[] = [
    {
      code: 'Optimistic toggle(todo 2): 10 ms after the click, and after the answer',
      run: () =>
        this.optimistic(async (list, api) => {
          const saving = list.toggle(list.todos()[1]);
          await wait(10);
          const early = done(list.todos(), 2);
          await saving;
          return `done at 10 ms: ${early} · after the answer: ${done(list.todos(), 2)} · ${api.server.log.at(-1)}`;
        }),
    },
    {
      code: 'Pessimistic toggle (the CRUD lesson): the same timing',
      run: () =>
        withApi(this.env, { delay: 200, providers: [TodoApi] }, (api) =>
          measure(TodoCrud, api.injector, async (box) => {
            await box.instance.load();
            const saving = box.instance.toggle(box.instance.todos()[1]);
            await wait(10);
            const early = done(box.instance.todos(), 2);
            await saving;
            return `done at 10 ms: ${early} · after the answer: ${done(box.instance.todos(), 2)}`;
          }),
        ),
    },
    {
      code: 'Optimistic toggle(todo 2), the server answers 500',
      run: () =>
        this.optimistic(async (list) => {
          list.failNext.set(true);
          const saving = list.toggle(list.todos()[1]);
          await wait(10);
          const early = done(list.todos(), 2);
          await saving;
          return `done at 10 ms: ${early} · after the 500: ${done(list.todos(), 2)} · ${list.error()}`;
        }),
    },
    {
      code: 'Optimistic remove(todo 2), the server answers 500',
      run: () =>
        this.optimistic(async (list) => {
          list.failNext.set(true);
          const removing = list.remove(list.todos()[1]);
          await wait(10);
          const early = list.todos().length;
          await removing;
          const position = list.todos().findIndex((todo) => todo.id === 2) + 1;
          return `rows at 10 ms: ${early} · after the 500: ${list.todos().length}, todo 2 back at position ${position}`;
        }),
    },
    {
      code: 'Tick todo 2 (fails) and todo 3 (works) at once: undo only the failed todo',
      run: () =>
        this.optimistic(async (list, api) => {
          list.failNext.set(true);
          await Promise.all([list.toggle(list.todos()[1]), list.toggle(list.todos()[2])]);
          return `todo 2: ${done(list.todos(), 2)} · todo 3: ${done(list.todos(), 3)} · ${requests(api.server)}`;
        }),
    },
    {
      code: 'The same two ticks, undoing by restoring a copy of the whole list',
      run: () =>
        withApi(this.env, { delay: 200 }, async (api) => {
          const todos = signal(await firstValueFrom(api.http.get<Todo[]>('api/todos')));
          const toggle = async (id: number, url: string) => {
            const before = todos(); // a snapshot of every todo
            todos.update((list) =>
              list.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo)),
            );
            try {
              await firstValueFrom(api.http.patch(url, { done: true }));
            } catch {
              todos.set(before); // also throws away the other todo's change
            }
          };
          await Promise.all([toggle(2, 'api/todos/2?fail=500'), toggle(3, 'api/todos/3')]);
          const server = await firstValueFrom(api.http.get<Todo>('api/todos/3'));
          return `todo 2: ${done(todos(), 2)} · todo 3 on screen: ${done(todos(), 3)}, on the server: ${server.done}`;
        }),
    },
  ];
}
