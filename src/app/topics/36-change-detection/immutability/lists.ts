import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

/** OnPush (the default): it refreshes when its input gets a new reference. */
@Component({
  selector: 'app-item-list',
  template: '<p class="line">{{ items().length }} names: {{ items().join(", ") }}</p>',
  styleUrl: '../_shared/cd-lesson.scss',
})
export class ItemList {
  readonly items = input.required<string[]>();
}

// AN INPUT: the parent mutates the array, or replaces it
@Component({
  selector: 'app-list-owner',
  imports: [ItemList],
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- the parent always refreshes
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <app-item-list data-testid="input-list" [items]="names" />
    <div class="actions">
      <button type="button" class="btn" (click)="mutate('Sasuke')">names.push()</button>
      <button type="button" class="btn" (click)="replace('Sasuke')">names = [...names, x]</button>
    </div>
  `,
  styleUrl: '../_shared/cd-lesson.scss',
})
export class ListOwner {
  names = ['Naruto', 'Mikasa'];

  // MUTATE: same array, the child's input sees no change
  mutate(name: string): void {
    this.names.push(name);
  }

  // REPLACE: a new array, a new reference
  replace(name: string): void {
    this.names = [...this.names, name];
  }
}

// A SIGNAL: update() must return a new array too
@Component({
  selector: 'app-signal-list',
  template: `
    <p class="line" data-testid="signal-list">{{ count() }} names: {{ names().join(', ') }}</p>
    <div class="actions">
      <button type="button" class="btn" (click)="mutate('Sasuke')">update(list.push)</button>
      <button type="button" class="btn" (click)="replace('Sasuke')">update([...list, x])</button>
    </div>
  `,
  styleUrl: '../_shared/cd-lesson.scss',
})
export class SignalList {
  readonly names = signal(['Naruto', 'Mikasa']);
  readonly count = computed(() => this.names().length);

  mutate(name: string): void {
    this.names.update((list) => {
      list.push(name);
      return list; // the same array: Object.is says "no change"
    });
  }

  replace(name: string): void {
    this.names.update((list) => [...list, name]);
  }
}

export interface Ninja {
  name: string;
  address: { city: string };
}

/** A nested object in a signal. */
@Component({
  selector: 'app-ninja-card',
  template:
    '<p class="line" data-testid="ninja">{{ ninja().name }} lives in {{ ninja().address.city }}</p>',
  styleUrl: '../_shared/cd-lesson.scss',
})
export class NinjaCard {
  readonly ninja = signal<Ninja>({ name: 'Naruto', address: { city: 'Konoha' } });
}
