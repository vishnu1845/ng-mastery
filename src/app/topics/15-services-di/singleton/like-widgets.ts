import { Component, inject } from '@angular/core';
import { InstanceIds } from '../_shared/instance-ids';
import { LikeStore } from './like-store';

@Component({
  selector: 'app-like-button',
  styleUrl: './like-widgets.scss',
  template: `
    <button type="button" (click)="store.likes.set(store.likes() + 1)">♥ Like</button>
    <p class="mono">{{ id }} → {{ store.id }}</p>
  `,
})
export class LikeButton {
  protected readonly id = inject(InstanceIds).next('LikeButton');
  protected readonly store = inject(LikeStore);
}

@Component({
  selector: 'app-like-total',
  styleUrl: './like-widgets.scss',
  template: `
    <p>
      <strong>{{ store.likes() }}</strong> likes in total
    </p>
    <p class="mono">{{ id }} → {{ store.id }}</p>
  `,
})
export class LikeTotal {
  protected readonly id = inject(InstanceIds).next('LikeTotal');
  protected readonly store = inject(LikeStore);
}
