## Definition

**`snapshot()`** gives a [[resource|resource]]'s whole state as **one [[signal|signal]] value**: `{ status, value }`, or `{ status: 'error', error }`. **`resourceFromSnapshots()`** does the reverse: it turns any signal of snapshots into a **read-only resource**. Together they let you **build new resources from existing ones** with plain [[computed|`computed()`]] or [[linked-signal|`linkedSignal()`]], for example a derived value, or one that keeps the old value while the next one loads.

## Example

```ts
import { computed, linkedSignal, resource, resourceFromSnapshots, ResourceSnapshot } from '@angular/core';

readonly person = resource({ params: () => this.id(), loader: ({ params }) => fetchPerson(params) });

// 1. A DERIVED RESOURCE: same status, a different value
readonly greeting = resourceFromSnapshots(
  computed((): ResourceSnapshot<string | undefined> => {
    const snap = this.person.snapshot();
    if (snap.status === 'error') return snap;
    return { ...snap, value: snap.value ? `Hello, ${snap.value.name}!` : undefined };
  }),
);

// 2. KEEP THE OLD VALUE WHILE THE NEXT ONE LOADS (no flash of empty)
readonly steady = resourceFromSnapshots(
  linkedSignal<PersonSnapshot, PersonSnapshot>({
    source: this.person.snapshot,
    computation: (snap, previous) => {
      const before = previous?.value;
      if (snap.status === 'loading' && before && before.status !== 'error' && before.value) {
        return { status: 'loading', value: before.value };
      }
      return snap;
    },
  }),
);
```

## Key points

- **Measured in the demo**, after person 1 loaded:

  | Moment           | `person` (source)      | `greeting`                 | `steady`                     |
  | ---------------- | ---------------------- | -------------------------- | ---------------------------- |
  | pick 2, loading  | `loading`, `undefined` | `loading`, `undefined`     | `loading`, **Naruto** (kept) |
  | pick 2, done     | `resolved`, Goku       | `resolved`, "Hello, Goku!" | `resolved`, Goku             |
  | pick 4 (missing) | `error`                | `error`                    | `error`                      |

  The source's snapshot read `{ status: 'loading', value: undefined }`, then `{ status: 'error', error: Error("Person 4 not found") }`.

- **One value instead of five signals.** A snapshot is a [[union-type|union type]]: after `if (snap.status === 'error')`, [[typescript|TypeScript]] knows `snap.error` exists. That makes it easy to pass a resource's state to a child [[component|component]] as one input.
- **The new resource follows the source's status**, because you copy it. Return the error snapshot unchanged so the error flows through.
- **Read-only:** a resource from snapshots has no `set()` or `reload()`; reload the source.
- **Status:** `snapshot()` and `ResourceSnapshot` are stable; `resourceFromSnapshots()` is **`@experimental`** in Angular 22.

## Say it like this

"snapshot() gives a resource's whole state as one value: status plus value, or status error plus the error. resourceFromSnapshots turns a signal of snapshots back into a read-only resource. So I can build resources with computed or linkedSignal. In my demo, a greeting resource followed the source's status, and a linkedSignal version kept Naruto on screen while person 2 loaded, where the source showed undefined. resourceFromSnapshots is still experimental in Angular 22; snapshot() is stable."
