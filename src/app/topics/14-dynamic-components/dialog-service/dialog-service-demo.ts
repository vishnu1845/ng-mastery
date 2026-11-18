import { afterNextRender, Component, DOCUMENT, inject, Injector, signal } from '@angular/core';
import { DialogService } from './dialog-service';

/** Asks for confirmation through the service, and counts the dialogs that sit on <body>. */
@Component({
  selector: 'app-dialog-service-demo',
  styleUrl: './dialog-service-demo.scss',
  templateUrl: './dialog-service-demo.html',
})
export default class DialogServiceDemo {
  private readonly dialogs = inject(DialogService);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);

  protected readonly skipAttach = signal(false);
  protected readonly answers = signal<string[]>([]);
  protected readonly onBody = signal(0);
  protected readonly lastDialog = signal('');

  protected async deleteAccount(name: string): Promise<void> {
    const answer = this.dialogs.confirm(`Delete ${name}'s account?`, 'This cannot be undone.', {
      attach: !this.skipAttach(),
    });
    this.countOnBody();
    afterNextRender(() => this.describeLast(), { injector: this.injector });

    const confirmed = await answer;
    this.answers.update((answers) => [`${name}: ${confirmed ? 'deleted' : 'kept'}`, ...answers]);
    this.countOnBody();
  }

  protected closeAll(): void {
    this.dialogs.closeAll();
  }

  // DEMO ONLY: read straight from the page
  private describeLast(): void {
    const dialog = [...this.document.querySelectorAll<HTMLDialogElement>('.dialog-host dialog')].at(
      -1,
    );
    if (!dialog) return;
    const title = dialog.querySelector('h2')?.textContent?.trim();
    this.lastDialog.set(`open: ${dialog.open}, title: "${title}"`);
  }

  private countOnBody(): void {
    this.onBody.set(this.document.body.querySelectorAll(':scope > .dialog-host').length);
  }
}
