## Definition

A **dialog [[service|service]]** opens a [[component|component]] from anywhere in the app and puts it on `<body>`, outside every component's view. It uses the standalone **`createComponent()`** function with a `hostElement`, then **`ApplicationRef.attachView()`**, so Angular checks the new component like any other.

## Example

```ts
@Service()
export class DialogService {
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);

  confirm(title: string): Promise<boolean> {
    return new Promise((resolve) => {
      const host = document.createElement('div');
      document.body.appendChild(host);

      const dialog = createComponent(ConfirmDialog, {
        environmentInjector: this.injector,
        hostElement: host,
        bindings: [
          inputBinding('title', () => title),
          outputBinding<boolean>('answered', (answer) => {
            dialog.destroy();
            host.remove();
            resolve(answer);
          }),
        ],
      });

      this.appRef.attachView(dialog.hostView); // without this, Angular never checks it
    });
  }
}
```

```ts
const ok = await this.dialogs.confirm("Delete Itachi's account?");
```

## Key points

- **Measured in the demo:**

  |                       | With `attachView()` | Without it          |
  | --------------------- | ------------------- | ------------------- |
  | Dialog open           | Yes                 | **No**              |
  | Title shown           | Yes                 | **Empty**           |
  | Focus                 | On Confirm          | Nowhere             |
  | Host left on `<body>` | Removed on close    | Stays until removed |

- **Why:** a component created outside a [[view-container-ref|`ViewContainerRef`]] belongs to no view. Until `attachView()`, [[change-detection|change detection]] never visits it, so its bindings stay empty and even its `afterNextRender()` never runs.
- **Clean up the host yourself.** Measured: after `destroy()`, the host of a never-attached dialog was still on `<body>`, so the service calls `host.remove()` too.
- **`closeAll()`** cancels every open dialog. Call it on navigation, so no dialog outlives its page.
- **The native `<dialog>` with `showModal()`** gives the backdrop, Escape (the `cancel` event), focus inside the dialog, and an inert page behind it. `autofocus` picks the first focused button.
- **`environmentInjector` is required.** It lets the dialog inject root services.
- Angular Material's `MatDialog` and the CDK Overlay do all of this for you (see the Angular Material topic).

## Say it like this

**Q: How would you build a dialog service in Angular?**

"I use the standalone createComponent function with a host element appended to the body, and attach its view to ApplicationRef, otherwise it's never checked. I pass data with inputBinding, return a Promise with the answer, and on close destroy it and remove the element. For accessibility, I use the native dialog element."
