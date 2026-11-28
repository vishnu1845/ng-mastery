import { afterNextRender, Component, inject, Injector, signal } from '@angular/core';
import { LikeStore } from './like-store';
import { LikeButton, LikeTotal } from './like-widgets';

/** Two widgets share one LikeStore. Recreating them, or leaving the lesson, keeps the store. */
@Component({
  selector: 'app-singleton-demo',
  imports: [LikeButton, LikeTotal],
  styleUrl: './singleton-demo.scss',
  templateUrl: './singleton-demo.html',
})
export default class SingletonDemo {
  private readonly injector = inject(Injector);
  // A new id destroys the widgets and creates new ones
  protected readonly round = signal<{ id: number }[]>([]);
  protected readonly store = signal<LikeStore | null>(null);

  constructor() {
    // In the browser, so the store's creation time is this page's, not the server's
    afterNextRender(() => {
      this.recreate();
      // Read after the widgets exist, so the first widget is what creates the store
      afterNextRender(() => this.store.set(this.injector.get(LikeStore)), {
        injector: this.injector,
      });
    });
  }

  protected recreate(): void {
    this.round.update(([round]) => [{ id: (round?.id ?? 0) + 1 }]);
  }
}
