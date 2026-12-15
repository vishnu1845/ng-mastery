## Definition

Four Material pieces cover most business screens. **`mat-table`** renders rows from a **`MatTableDataSource`**, which also sorts (with **`MatSort`**), filters and pages (with **`MatPaginator`**). **`MatDialog`** opens a [[component|component]] in an [[overlay|overlay]] with a backdrop, a [[focus-trap|focus trap]] and the right [[aria|ARIA]], and gives back the result through `afterClosed()`. **`mat-form-field`** wraps an input with a label, hints and **`mat-error`** messages. **`MatSnackBar`** shows a short message with one button (like Undo), and reads it out to [[screen-reader|screen readers]].

## Example

```ts
export class NinjaRoster {
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  protected readonly data = new MatTableDataSource(NINJAS);

  add(): void {
    this.dialog
      .open(AddNinjaDialog, { data: { village: 'Leaf' } })
      .afterClosed()
      .subscribe((ninja?: Ninja) => {
        if (!ninja) return; // Escape, backdrop click or Cancel
        this.data.data = [...this.data.data, ninja];
        this.snackBar
          .open(`Added ${ninja.name}`, 'Undo', { duration: 5000 })
          .onAction()
          .subscribe(() => this.remove(ninja));
      });
  }
}
```

<!-- prettier-ignore -->
```html
<!-- add-ninja-dialog: closing with a value hands it to afterClosed() -->
<h2 mat-dialog-title>Add a ninja</h2>
<mat-dialog-content>
  <mat-form-field>
    <mat-label>Name</mat-label>
    <input matInput [formControl]="name" />
    @if (name.hasError('required')) {
      <mat-error>A name is required</mat-error>
    }
  </mat-form-field>
</mat-dialog-content>
<mat-dialog-actions>
  <button matButton mat-dialog-close>Cancel</button>
  <button matButton="filled" [mat-dialog-close]="{ name: name.value }" [disabled]="name.invalid">Add</button>
</mat-dialog-actions>
```

## Key points

- **Measured in the demo:** the ninja roster's dialog, form field, snack bar and table, opened and driven from the cases.

  | Measured                                                         | Result                                                                                                                                     |
  | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
  | `dialog.open()`: the container's ARIA, and the rest of the page  | `role="dialog"`, `aria-modal="false"` · `<app-root>` gets `aria-hidden="true"` · removed after close                                       |
  | Focus when the dialog opens, and after it closes                 | on the first field (`input[formcontrolname=name]`) · back on the button that opened it                                                     |
  | `afterClosed()` for Escape, a backdrop click, `close(value)`     | `undefined` · `undefined` · `{"name":"Mikasa"}`                                                                                            |
  | A synthetic Escape with only `key`, then with `keyCode: 27`      | still open · closed (the CDK reads the old `keyCode`)                                                                                      |
  | `disableClose: true`, then Escape and a backdrop click           | still open; `keydownEvents()` and `backdropClick()` still report both                                                                      |
  | The dialog surface without and with `panelClass: 'app-material'` | `rgb(255, 255, 255)` (the fallback) · `rgb(18, 19, 22)` (the theme's dark surface)                                                         |
  | `MatDialogConfig` defaults                                       | `hasBackdrop` true, `disableClose` false, `autoFocus` `'first-tabbable'`, `restoreFocus` true, `ariaModal` false, `closeOnNavigation` true |
  | `mat-error` for an untouched field, touched, "Li", "Lee"         | nothing · "A name is required" · "At least 3 letters" · nothing                                                                            |
  | `MatSnackBarConfig` defaults                                     | `duration` 0 (stays until dismissed), `politeness` `'polite'`, bottom center                                                               |
  | The snack bar's live region, at once and 200ms later             | `aria-live="polite"` holds "" · holds "Added Neji Undo" (moved in after 150ms)                                                             |
  | Two snack bars opened one after the other                        | 1 on screen; the first is dismissed with `dismissedByAction: false`                                                                        |
  | `sortData()` by missions, descending                             | Kakashi 1141, Gaara 87, Temari 66                                                                                                          |
  | Table sort vs `Array.sort()` on 9, 10, 100                       | `9, 10, 100` (numbers) · `10, 100, 9` (text)                                                                                               |
  | `filter = 'ka'`, then `'sand'`                                   | Kakashi, Shikamaru · Gaara, Temari (matches any column, case-insensitive)                                                                  |
  | `MatPaginatorIntl.getRangeLabel()`                               | `"1 – 9 of 9"` (page size 50) · pages of 4: `"1 – 4 of 9"`, `"9 – 9 of 9"` · empty: `"0 of 0"`                                             |

- **Dialog results:** close with a value through `[mat-dialog-close]="value"` or `ref.close(value)`. Escape, the backdrop and a bare `mat-dialog-close` all give `undefined`, so check before using it.
- **The dialog is accessible by default:** focus moves in, is trapped, and returns to the opener; the rest of the page gets `aria-hidden`. Give it a `mat-dialog-title` (it becomes `aria-labelledby`). `aria-modal` is `false` by default on purpose, because some screen readers hide content wrongly with it; set `ariaModal: true` if you need it.
- **`disableClose: true`** is for forms that must not lose input: the dialog ignores Escape and the backdrop, but you can still listen to both and ask "discard changes?".
- **Dialogs render outside your component** (in `.cdk-overlay-container`, at the end of `<body>`). A theme or styles scoped to a component don't reach them: use a global theme, or `panelClass` with a global class.
- **`MatTableDataSource`** owns sorting, filtering and paging once you set its `sort` and `paginator` (after the view exists). Its sort compares numbers as numbers. For server-side data, skip it and pass plain arrays or an observable to `[dataSource]`.
- **Filtering** matches the text of all columns together by default. Set `filterPredicate` to filter by one column.
- **`mat-error` shows only when the control is invalid and touched** (or the form was submitted): the default `ErrorStateMatcher`. Provide `ShowOnDirtyErrorStateMatcher` (or your own) to show them while the user types.
- **One snack bar at a time:** opening a new one dismisses the current one. The message goes into an `aria-live` region a moment after it appears, so screen readers read it once. `duration` 0 means it stays until dismissed: set one for "Undo" messages.
- **Translating the paginator:** provide your own `MatPaginatorIntl` (the labels and `getRangeLabel`).

## Say it like this

"Most screens need four Material pieces. mat-table with MatTableDataSource handles sorting, filtering and paging, and sorts numbers as numbers. MatDialog opens a component in an overlay, traps focus, hides the rest of the page from screen readers, and returns the result through afterClosed, which is undefined for Escape or the backdrop. mat-form-field with mat-error shows messages once a field is touched. MatSnackBar shows one message at a time and announces it. In the demo, focus went back to the opening button after every close."
