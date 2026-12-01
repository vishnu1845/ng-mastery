import { Component, inject, Injector, resource, ResourceRef, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { fetchPerson, Person } from '../_shared/fake-api';
import { ResourcePanel } from '../_shared/resource-panel';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Drive one resource through every status it has. */
@Component({
  imports: [CaseList, ResourcePanel],
  selector: 'app-status-reload-demo',
  styleUrl: './status-reload-demo.scss',
  templateUrl: './status-reload-demo.html',
})
export default class StatusReloadDemo {
  private readonly injector = inject(Injector);
  protected readonly id = signal<number | undefined>(undefined);
  protected readonly lastReload = signal<string | null>(null);

  protected readonly person = resource({
    params: () => this.id(),
    loader: ({ params, abortSignal }) => fetchPerson(params, abortSignal),
  });

  protected reload(): void {
    this.lastReload.set(`reload() returned ${this.person.reload()}`);
  }

  protected setLocally(): void {
    this.person.set({ id: 0, name: 'Typed by you', city: '—' });
  }

  protected readonly cases: Case[] = [
    {
      code: 'person.reload();   // after it loaded person 1\nperson.value() while reloading',
      run: async () => {
        const { person } = await this.loadedPerson();
        person.reload();
        return this.describeNextLoad(person);
      },
    },
    {
      code: 'id.set(2);   // after it loaded person 1\nperson.value() while loading',
      run: async () => {
        const { person, id } = await this.loadedPerson();
        id.set(2);
        return this.describeNextLoad(person);
      },
    },
  ];

  /** A separate resource that has finished loading person 1 (200 ms loads). */
  private async loadedPerson() {
    const id = signal(1);
    const person = resource({
      params: () => id(),
      loader: ({ params, abortSignal }) => fetchPerson(params, abortSignal, 200),
      injector: this.injector,
    });
    await pause(300);
    return { person, id };
  }

  /** Status and value 50 ms into the next load, then clean up. */
  private async describeNextLoad(person: ResourceRef<Person | undefined>): Promise<string> {
    await pause(50);
    const result = `status ${person.status()}, value ${person.value()?.name ?? 'undefined'}`;
    person.destroy();
    return result;
  }
}
