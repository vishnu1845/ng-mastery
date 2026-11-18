import { Component, computed, input, numberAttribute, output, signal } from '@angular/core';

/** A normal Angular component. The demo turns it into the custom element <mastery-like-badge>. */
@Component({
  selector: 'app-like-badge',
  styleUrl: './like-badge.scss',
  template: `
    <span class="name">{{ name() }}</span>
    <button type="button" (click)="like()">♥ {{ total() }}</button>
  `,
})
export class LikeBadge {
  readonly name = input('Someone');
  readonly startLikes = input(0, { transform: numberAttribute }); // attribute: start-likes
  readonly liked = output<number>(); // becomes a DOM CustomEvent named "liked"

  private readonly added = signal(0);
  protected readonly total = computed(() => this.startLikes() + this.added());

  protected like(): void {
    this.added.update((added) => added + 1);
    this.liked.emit(this.total());
  }
}
