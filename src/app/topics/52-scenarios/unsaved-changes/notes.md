## Definition

**Unsaved changes** protection asks "leave anyway?" before the user loses typed work. Inside the app, a **[[can-deactivate|`canDeactivate`]] [[route-guard|guard]]** runs before the router leaves a [[route|route]]: it asks the page `hasUnsavedChanges()` (usually `form.dirty`) and returns `true`, or a `Promise<boolean>` from a confirm dialog. For closing or reloading the tab the router never runs, so the page also listens to the window's **[[beforeunload|`beforeunload`]]** event and calls `preventDefault()`, which makes the browser show its own "Leave site?" dialog.

## Example

```ts
export interface LeavesSafely {
  hasUnsavedChanges(): boolean;
}

/** Leaving with unsaved changes needs a yes. */
export const unsavedChangesGuard: CanDeactivateFn<LeavesSafely> = (page) =>
  !page.hasUnsavedChanges() ||
  inject(ConfirmLeave).ask('You have unsaved changes. Leave this page anyway?');

{ path: 'profile', component: ProfileEditor, canDeactivate: [unsavedChangesGuard] }
```

```ts
@Component({
  host: { '(window:beforeunload)': 'beforeUnload($event)' },
  // …
})
export class ProfileEditor implements LeavesSafely {
  hasUnsavedChanges() {
    return this.form.dirty;
  }

  async save() {
    await firstValueFrom(this.http.patch('api/users/3', this.form.getRawValue()));
    this.form.markAsPristine(); // saved: leaving is safe again
  }

  /** Closing or reloading the tab: the browser shows its own "Leave site?" dialog. */
  protected beforeUnload(event: BeforeUnloadEvent) {
    if (this.hasUnsavedChanges()) event.preventDefault();
  }
}
```

## Key points

- **Measured in the demo** (a small app with its own router):

  | Measured                                  | Result                                                                                                    |
  | ----------------------------------------- | --------------------------------------------------------------------------------------------------------- |
  | Open `/profile`, leave without typing     | URL `/` · not asked                                                                                       |
  | Type a new name, leave, click "Stay"      | asked "You have unsaved changes…" · navigation result `false` · still on `/profile` · the typed name kept |
  | Type a new name, leave, click "Leave"     | navigation result `true` · URL `/`                                                                        |
  | Type, Save, then leave                    | not asked · `PATCH api/users/3 {"name":"Naruto the Hokage","city":"Bengaluru"}`                           |
  | Type, then close the tab (`beforeunload`) | before typing: `defaultPrevented` false · after typing: true                                              |

- **Dirty means "changed since the last save".** Call `markAsPristine()` after a successful save, or the guard keeps asking. (Typing a value back to the original still counts as dirty; compare with the saved value if that matters.)
- **Make the guard generic** with an interface (`LeavesSafely`). Every editing page implements `hasUnsavedChanges()`; one guard serves them all.
- **The guard can return a [[promise|Promise]]** (or an [[observable]]), so a styled in-page dialog or a CDK/Material dialog works. `window.confirm()` also works but blocks the tab and can't be styled or tested.
- **`beforeunload` is separate.** The router guard can't stop a reload, a closed tab or a typed URL; only `beforeunload` can, and browsers show their own text (custom messages are ignored). Add the listener only while there are changes; it can stop the page from entering the back/forward cache.
- **Router navigation result:** `navigateByUrl()` resolves `false` when a guard says no; the URL and the form stay as they were.
- **Ask once per navigation.** If a second navigation starts while the question is open, answer the old one with "stay" (the demo's `ConfirmLeave` does) so promises don't pile up.
- Other cases interviewers like: auto-save drafts instead of asking, and skipping the question after a successful submit.

## Say it like this

"I add a canDeactivate guard that asks the page whether it has unsaved changes, usually form dirty, and if so returns a promise from a confirm dialog. One interface with hasUnsavedChanges lets one guard serve every editor. After a save I call markAsPristine. For reload or closing the tab the router doesn't run, so I listen to beforeunload and call preventDefault. In the demo, clicking Stay returned false and kept the typed name, saving first skipped the question, and typing made beforeunload's defaultPrevented flip to true."
