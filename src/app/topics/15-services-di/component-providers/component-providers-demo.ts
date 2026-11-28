import { Component, inject, signal } from '@angular/core';
import { ChatRoom, Lobby } from './chat';
import { DestroyLog } from './message-store';

const NAMES = ['Konoha', 'Paradis', 'Fairy Tail', 'Amestris', 'Kimetsu'];

/** Rooms come and go, and each takes its own MessageStore with it. */
@Component({
  selector: 'app-component-providers-demo',
  imports: [ChatRoom, Lobby],
  styleUrl: './component-providers-demo.scss',
  templateUrl: './component-providers-demo.html',
})
export default class ComponentProvidersDemo {
  protected readonly destroyLog = inject(DestroyLog);
  protected readonly rooms = signal(NAMES.slice(0, 2));

  protected addRoom(): void {
    this.rooms.update((rooms) => [...rooms, NAMES[rooms.length % NAMES.length]]);
  }

  protected removeLast(): void {
    this.rooms.update((rooms) => rooms.slice(0, -1));
  }
}
