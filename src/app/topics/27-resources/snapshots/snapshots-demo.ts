import {
  Component,
  computed,
  linkedSignal,
  resource,
  resourceFromSnapshots,
  ResourceSnapshot,
  signal,
} from '@angular/core';
import { fetchPerson, Person } from '../_shared/fake-api';
import { ResourcePanel } from '../_shared/resource-panel';

type PersonSnapshot = ResourceSnapshot<Person | undefined>;

/** snapshot(): the whole state as one value. resourceFromSnapshots(): a resource built from it. */
@Component({
  imports: [ResourcePanel],
  selector: 'app-snapshots-demo',
  styleUrl: './snapshots-demo.scss',
  templateUrl: './snapshots-demo.html',
})
export default class SnapshotsDemo {
  protected readonly id = signal<number | undefined>(undefined);

  // THE SOURCE
  protected readonly person = resource({
    params: () => this.id(),
    loader: ({ params, abortSignal }) => fetchPerson(params, abortSignal),
  });

  /** The snapshot as text: Error objects don't survive JSON.stringify. */
  protected readonly snapshotText = computed(() => {
    const snap = this.person.snapshot();
    if (snap.status === 'error')
      return `{ status: 'error', error: Error("${snap.error.message}") }`;
    return `{ status: '${snap.status}', value: ${snap.value ? `{ name: '${snap.value.name}' }` : 'undefined'} }`;
  });

  // 1. A DERIVED RESOURCE: same status, a different value
  protected readonly greeting = resourceFromSnapshots(
    computed((): ResourceSnapshot<string | undefined> => {
      const snap = this.person.snapshot();
      if (snap.status === 'error') return snap;
      return { ...snap, value: snap.value ? `Hello, ${snap.value.name}!` : undefined };
    }),
  );

  // 2. KEEP THE OLD VALUE WHILE THE NEXT ONE LOADS (no flash of empty)
  private readonly steadySnapshot = linkedSignal<PersonSnapshot, PersonSnapshot>({
    source: this.person.snapshot,
    computation: (snap, previous) => {
      const before = previous?.value;
      if (snap.status === 'loading' && before && before.status !== 'error' && before.value) {
        return { status: 'loading', value: before.value };
      }
      return snap;
    },
  });
  protected readonly steady = resourceFromSnapshots(this.steadySnapshot);
}
