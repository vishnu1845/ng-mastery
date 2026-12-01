import { Component, inject, Injector, resource, signal, viewChild } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { fetchPerson, PEOPLE } from '../_shared/fake-api';
import { ResourcePanel } from '../_shared/resource-panel';

/** A resource that loads a person whenever the selected id changes. */
@Component({
  imports: [CaseList, ResourcePanel],
  selector: 'app-resource-demo',
  styleUrl: './resource-demo.scss',
  templateUrl: './resource-demo.html',
})
export default class ResourceDemo {
  private readonly injector = inject(Injector);
  protected readonly ids = [...PEOPLE.map((person) => person.id), 4];

  // THE INPUT: change it, and the resource loads again
  protected readonly id = signal<number | null>(null);

  // THE RESOURCE: params → loader → value / status / error
  protected readonly person = resource({
    params: () => {
      const id = this.id();
      return id === null ? undefined : { id }; // undefined = don't load (idle)
    },
    loader: ({ params, abortSignal }) => fetchPerson(params.id, abortSignal),
  });

  private readonly panel = viewChild.required(ResourcePanel);

  protected pick(id: number | null): void {
    this.panel().clearHistory();
    this.id.set(id);
  }

  protected readonly cases: Case[] = [
    {
      code: '// a resource that failed: person 4\nperson.value()',
      run: async () => {
        const failed = resource({
          loader: () => fetchPerson(4, undefined, 50),
          injector: this.injector,
        });
        await new Promise((resolve) => setTimeout(resolve, 150));
        try {
          return `returned ${JSON.stringify(failed.value())}`;
        } finally {
          failed.destroy();
        }
      },
    },
    {
      code: '// the same resource\nperson.hasValue(), person.error()?.message',
      run: async () => {
        const failed = resource({
          loader: () => fetchPerson(4, undefined, 50),
          injector: this.injector,
        });
        await new Promise((resolve) => setTimeout(resolve, 150));
        const result = `hasValue() is ${failed.hasValue()}, error() is "${failed.error()?.message}"`;
        failed.destroy();
        return result;
      },
    },
  ];
}
