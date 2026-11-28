import { Component, inject, input } from '@angular/core';
import { MessageStore } from './message-store';

@Component({
  selector: 'app-message-list',
  styleUrl: './chat.scss',
  template: `
    <ul>
      @for (message of store.messages(); track $index) {
        <li>{{ message }}</li>
      } @empty {
        <li class="muted">No messages.</li>
      }
    </ul>
    <p class="mono">list → {{ store.id }}</p>
  `,
})
export class MessageList {
  protected readonly store = inject(MessageStore);
}

@Component({
  selector: 'app-message-input',
  styleUrl: './chat.scss',
  template: `
    <form (submit)="send($event, box)">
      <input #box [attr.aria-label]="'Message for ' + room()" placeholder="Say something" />
      <button type="submit">Send</button>
    </form>
    <p class="mono">input → {{ store.id }}</p>
  `,
})
export class MessageInput {
  readonly room = input('');
  protected readonly store = inject(MessageStore);

  protected send(event: Event, box: HTMLInputElement): void {
    event.preventDefault();
    if (!box.value.trim()) return;
    this.store.send(box.value.trim());
    box.value = '';
  }
}

/** Provides its own MessageStore: one copy per room, shared by the room's children. */
@Component({
  selector: 'app-chat-room',
  imports: [MessageList, MessageInput],
  providers: [MessageStore],
  styleUrl: './chat.scss',
  template: `
    <h3>{{ name() }}</h3>
    <app-message-list />
    <app-message-input [room]="name()" />
  `,
})
export class ChatRoom {
  readonly name = input.required<string>();
}

/** No providers: it gets the app's root MessageStore. */
@Component({
  selector: 'app-lobby',
  imports: [MessageList, MessageInput],
  styleUrl: './chat.scss',
  template: `
    <h3>Lobby (no providers)</h3>
    <app-message-list />
    <app-message-input room="Lobby" />
  `,
})
export class Lobby {}
