import { inject, OnDestroy, Service, signal } from '@angular/core';
import { InstanceIds } from '../_shared/instance-ids';

/** Messages of one chat. Root by default; a ChatRoom provides its own copy. */
@Service()
export class MessageStore implements OnDestroy {
  readonly id = inject(InstanceIds).next('MessageStore');
  private readonly destroyLog = inject(DestroyLog);
  readonly messages = signal<string[]>([]);

  send(text: string): void {
    this.messages.update((messages) => [...messages, text]);
  }

  // A service's only lifecycle hook. For a component-level copy, it runs with the component
  ngOnDestroy(): void {
    this.destroyLog.add(this.id);
  }
}

/** DEMO ONLY: remembers which stores were destroyed, to show it on the page. */
@Service()
export class DestroyLog {
  readonly destroyed = signal<string[]>([]);

  add(id: string): void {
    // Destroy runs during a render, so the list is updated right after it
    queueMicrotask(() => this.destroyed.update((ids) => [...ids, id]));
  }
}
