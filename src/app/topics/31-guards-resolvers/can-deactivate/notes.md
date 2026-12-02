## Definition

**`canDeactivate`** is a [[route-guard|guard]] that runs when you try to **leave** a [[route|route]]. It receives the **page [[component|component]] itself**, so it can ask it, for example, "do you have unsaved changes?", and then let the navigation go on, or cancel it to keep the user on the page. Its typical job: "Leave without saving?"

## Example

```ts
export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (page) =>
  !page.hasUnsavedChanges() || inject(ConfirmDialog).ask('Leave without saving your note?');

{ path: 'editor', component: EditorPage, canDeactivate: [unsavedChangesGuard] }
```

```ts
export class EditorPage implements HasUnsavedChanges {
  readonly draft = signal('');
  readonly saved = signal('');
  readonly hasUnsavedChanges = computed(() => this.draft() !== this.saved());
}
```

## Key points

- **Measured in the demo:**

  | In the editor        | Then                  | Result                                                        |
  | -------------------- | --------------------- | ------------------------------------------------------------- |
  | nothing typed        | click Home            | left at once                                                  |
  | typed "draft"        | click Home            | the dialog asked; **Stay** kept `…/editor`                    |
  | typed, not saved     | the **Back** arrow    | the dialog asked; **Stay** kept `…/editor` in the address bar |
  | typed, not saved     | click Home, **Leave** | left to Home                                                  |
  | typed, then **Save** | click Home            | left at once                                                  |

- **The guard can wait for an answer**: it returned the `ConfirmDialog` [[promise|Promise]], and the navigation paused until a button was clicked.
- **Back works too.** The router restored the editor's URL when the guard said no, so the address bar and the page stayed in sync.
- **Avoid `window.confirm()`** in apps you test or style: it blocks the page. An in-page dialog (or a dialog [[service|service]]) is friendlier.
- **It does not cover closing the tab or reloading.** For that, listen to the browser's `beforeunload` event while there are unsaved changes.
- **Typed with the component:** `CanDeactivateFn<T>` gets the component, the current route, the current state and the next state, so it can allow some destinations (like "Save and continue").

## Say it like this

"canDeactivate is a guard that runs when you try to leave a route. It gets the page component itself, so it can ask whether there are unsaved changes, and then allow the navigation or cancel it. In my demo, leaving the editor with a draft opened a confirm dialog; the guard returned its promise, so the navigation waited, and Stay kept me on the editor, even with the Back button. After saving, it let me go. It doesn't cover closing the tab, so I add a beforeunload listener for that."
