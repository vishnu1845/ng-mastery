## Definition

A [[component|component]]'s **[[change-detection|change detection]] strategy** decides whether a tick that reaches it refreshes its [[template|template]]. **[[onpush|OnPush]]** (`CheckOnce`) refreshes only when the component is **marked**: an input gets a new reference, an event fires inside it, a [[signal|signal]] its template reads changes, the async [[pipe|pipe]] emits, or `markForCheck()` is called. **[[eager-change-detection|Eager]]** (`CheckAlways`) refreshes every time its parent is checked. **Since Angular 22, a component with no `changeDetection` setting is OnPush.** `Eager` is the new name of the old `Default`.

## Example

```ts
@Component({
  selector: 'app-user-card', // no setting: OnPush in Angular 22
  template: `<p>{{ user().name }} · {{ note }}</p>`,
})
export class UserCard {
  readonly user = input.required<User>();
  note = 'start';
}

@Component({
  selector: 'app-legacy-card',
  changeDetection: ChangeDetectionStrategy.Eager, // checked with its parent, always
  template: `<p>{{ user().name }} · {{ note }}</p>`,
})
export class LegacyCard {
  readonly user = input.required<User>();
  note = 'start';
}
```

## Key points

- **Measured in the demo** (the parent is Eager, so each refresh of it reaches both children):

  | What                                                                | No setting (OnPush)                                         | Eager                     |
  | ------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------- |
  | Change a plain field in the child, refresh the parent               | field "changed", screen **"start"**                         | screen "changed"          |
  | Refresh the parent 3 times                                          | `ngDoCheck` **3**, template **0**                           | `ngDoCheck` 3, template 3 |
  | The parent mutates `user.name` (same object)                        | screen still "Naruto"                                       |                           |
  | The parent passes a new object, `{ name: 'Goku' }`                  | "Goku", and the changed note shows too                      |                           |
  | Click a button inside the child                                     | refreshed                                                   |                           |
  | `status.set('done')`, a signal the template reads                   | refreshed                                                   |                           |
  | `cdr.markForCheck()`                                                | refreshed                                                   |                           |
  | An Eager grandchild inside an OnPush child: change its field        | screen **"start"**: skipped with its parent                 |                           |
  | `ChangeDetectionStrategy.Default === ChangeDetectionStrategy.Eager` | **true** (`Default` is deprecated; OnPush is 0, Eager is 1) |                           |

- **`ngDoCheck` still runs on a skipped OnPush child.** The parent calls it before deciding; only the template is skipped. Heavy code in `ngDoCheck` costs you even with OnPush.
- **OnPush covers the whole subtree.** When an OnPush component is skipped, nothing under it is checked, even Eager children.
- **Inputs compare by reference** (`Object.is`). Mutating an object or array the parent passed in is invisible: use new objects (lesson "Immutability").
- **Upgrading to v22:** `ng update` adds `changeDetection: ChangeDetectionStrategy.Eager` to components that had no setting, so old apps behave the same. Remove it once a component uses signals or `markForCheck()`.
- **Interview line:** OnPush is not "check less often"; it is "check only when told". Signals tell Angular for you.

## Say it like this

"The change detection strategy decides whether a check that reaches a component refreshes its template. OnPush refreshes only when the component is marked: a new input reference, an event inside it, a signal it reads, the async pipe, or markForCheck. Eager, the old Default, refreshes every time its parent is checked. Since Angular 22 OnPush is the default. In my demo a changed plain field showed in the Eager child but not the OnPush one, and a mutated input object was ignored while a new object worked."
