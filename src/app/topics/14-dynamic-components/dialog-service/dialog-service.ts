import {
  ApplicationRef,
  createComponent,
  DOCUMENT,
  EnvironmentInjector,
  inject,
  inputBinding,
  outputBinding,
  Service,
} from '@angular/core';
import { ConfirmDialog } from './confirm-dialog';

/**
 * Opens dialogs from any component or service, on <body>, outside every component's view.
 * Nothing has to be written in a template.
 */
@Service()
export class DialogService {
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);
  private readonly document = inject(DOCUMENT);
  private readonly open = new Set<() => void>();

  /** Resolves with true for Confirm, false for Cancel or Escape. */
  confirm(title: string, message: string, options = { attach: true }): Promise<boolean> {
    return new Promise((resolve) => {
      const host = this.document.createElement('div');
      host.className = 'dialog-host';
      this.document.body.appendChild(host);

      const dialog = createComponent(ConfirmDialog, {
        environmentInjector: this.injector,
        hostElement: host,
        bindings: [
          inputBinding('title', () => title),
          inputBinding('message', () => message),
          outputBinding<boolean>('answered', (answer) => close(answer)),
        ],
      });

      const close = (answer: boolean) => {
        this.open.delete(cancel);
        dialog.destroy();
        host.remove(); // destroy() leaves it on <body> when the view was never attached
        resolve(answer);
      };
      const cancel = () => close(false);
      this.open.add(cancel);

      // ATTACH: without it, Angular never checks the dialog, and its bindings stay empty
      if (options.attach) this.appRef.attachView(dialog.hostView);
    });
  }

  /** Cancels every open dialog, for example when the user navigates away. */
  closeAll(): void {
    [...this.open].forEach((cancel) => cancel());
  }
}
