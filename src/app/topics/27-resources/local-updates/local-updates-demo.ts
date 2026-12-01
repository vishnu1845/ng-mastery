import { HttpClient, httpResource } from '@angular/common/http';
import { Component, inject, Injector, resource, signal } from '@angular/core';
import { User } from '@core/mock-api/mock-data';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { fetchPerson } from '../_shared/fake-api';
import { ResourcePanel } from '../_shared/resource-panel';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Change a resource's value yourself: optimistic updates, and what happens to a running load. */
@Component({
  imports: [CaseList, ResourcePanel],
  selector: 'app-local-updates-demo',
  styleUrl: './local-updates-demo.scss',
  templateUrl: './local-updates-demo.html',
})
export default class LocalUpdatesDemo {
  private readonly http = inject(HttpClient);
  private readonly injector = inject(Injector);

  protected readonly loaded = signal(false);
  protected readonly saveResult = signal<string | null>(null);
  protected readonly profile = httpResource<User>(() =>
    this.loaded() ? 'api/users/3' : undefined,
  );

  // OPTIMISTIC UPDATE: show the change now, save it, undo with reload() if the save fails
  protected rename(fail: boolean): void {
    const name = fail ? 'Naruto (will fail)' : 'Naruto the Seventh';
    this.profile.update((user) => (user ? { ...user, name } : user));
    this.saveResult.set('saving…');
    const url = fail ? 'api/users/3?fail=500' : 'api/users/3';
    this.http.patch<User>(url, { name }).subscribe({
      next: () => this.saveResult.set('saved'),
      error: () => {
        this.saveResult.set('save failed: reload() brought back the server value');
        this.profile.reload();
      },
    });
  }

  protected readonly cases: Case[] = [
    {
      code: '// a load is running (600 ms)\nperson.set({ … });',
      run: async () => {
        let aborted = false;
        const person = resource({
          loader: async ({ abortSignal }) => {
            abortSignal.addEventListener('abort', () => (aborted = true));
            return fetchPerson(1, abortSignal);
          },
          injector: this.injector,
        });
        await pause(100);
        person.set({ id: 9, name: 'Set by hand', city: '—' });
        await pause(700);
        const result = `status ${person.status()}, value ${person.value()?.name}, the load was aborted: ${aborted}`;
        person.destroy();
        return result;
      },
    },
    {
      code: '// after set(), the params change\nid.set(2);',
      run: async () => {
        const id = signal(1);
        const person = resource({
          params: () => id(),
          loader: ({ params, abortSignal }) => fetchPerson(params, abortSignal, 100),
          injector: this.injector,
        });
        await pause(200);
        person.set({ id: 9, name: 'Set by hand', city: '—' });
        const local = `${person.status()} "${person.value()?.name}"`;
        id.set(2);
        await pause(200);
        const result = `${local}, then ${person.status()} "${person.value()?.name}": new params win`;
        person.destroy();
        return result;
      },
    },
  ];
}
