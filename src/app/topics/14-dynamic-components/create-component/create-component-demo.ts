import { Component, ComponentRef, signal, viewChild, ViewContainerRef } from '@angular/core';
import { RunCount } from '@shared/ui/run-count/run-count';
import { RunCounter } from '@shared/utils/run-counter';
import { Toast, ToastKind } from './toast';

const NAMES = ['Gojo', 'Luffy', 'Mikasa', 'Naruto', 'Hinata', 'Levi'];

/** Creates, moves and destroys toasts with ViewContainerRef, and counts every one. */
@Component({
  selector: 'app-create-component-demo',
  imports: [RunCount],
  providers: [RunCounter],
  styleUrl: './create-component-demo.scss',
  templateUrl: './create-component-demo.html',
  // The server rendered no view container at #slot, so inserting components there after
  // hydration fails. This demo renders fresh in the browser instead.
  host: { ngSkipHydration: 'true' },
})
export default class CreateComponentDemo {
  // The place in this template where the toasts go
  private readonly slot = viewChild.required('slot', { read: ViewContainerRef });
  protected readonly onPage = signal(0);
  private turn = 0;

  protected add(kind: ToastKind, index?: number): void {
    const name = NAMES[this.turn++ % NAMES.length];
    const message = kind === 'success' ? `${name} saved the profile` : `${name}'s upload failed`;

    // CREATE: inserted at the end, or at the given index
    const ref = this.slot().createComponent(Toast, { index });
    ref.setInput('message', message);
    ref.setInput('kind', kind);

    // LISTEN: an output is a plain subscription on the instance
    ref.instance.closed.subscribe(() => this.close(ref));
    this.count();
  }

  private close(ref: ComponentRef<Toast>): void {
    ref.destroy(); // runs ngOnDestroy and removes it from the container
    this.count();
  }

  protected moveLastToTop(): void {
    const last = this.slot().get(this.slot().length - 1);
    if (last) this.slot().move(last, 0);
  }

  protected clear(): void {
    this.slot().clear(); // destroys every component in the container
    this.count();
  }

  private count(): void {
    this.onPage.set(this.slot().length);
  }
}
