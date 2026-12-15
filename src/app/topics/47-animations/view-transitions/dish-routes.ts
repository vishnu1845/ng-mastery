import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterLink, Routes, withViewTransitions } from '@angular/router';

export interface Dish {
  id: number;
  name: string;
  color: string;
}

export const DISHES: Dish[] = [
  { id: 1, name: 'Miso ramen', color: '#d97706' },
  { id: 2, name: 'Shoyu ramen', color: '#7c3aed' },
  { id: 3, name: 'Tonkotsu ramen', color: '#0891b2' },
];

const SWATCH = `
  .swatch { display: block; border-radius: 8px; }
  .small { width: 48px; height: 32px; }
  .big { width: 100%; height: 120px; }
`;

/** The menu: a small color swatch per dish. Each swatch has its own view-transition-name. */
@Component({
  selector: 'app-dish-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <h4 class="page">Menu</h4>
    <ul class="dishes">
      @for (dish of dishes; track dish.id) {
        <li>
          <a [routerLink]="['/dish', dish.id]">
            <span
              class="swatch small"
              [style.background]="dish.color"
              [style.view-transition-name]="'dish-' + dish.id"
            ></span>
            {{ dish.name }}
          </a>
        </li>
      }
    </ul>
  `,
  styles: `
    ${SWATCH}
    .dishes {
      list-style: none;
      padding: 0;
      display: grid;
      gap: 6px;
    }
    a {
      display: flex;
      align-items: center;
      gap: 8px;
    }
  `,
})
export class DishMenu {
  protected readonly dishes = DISHES;
}

/** One dish: the same view-transition-name, so the browser morphs the small swatch into this one. */
@Component({
  selector: 'app-dish-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <h4 class="page">{{ dish().name }}</h4>
    <span
      class="swatch big"
      [style.background]="dish().color"
      [style.view-transition-name]="'dish-' + dish().id"
    ></span>
    <a routerLink="/">Back to the menu</a>
  `,
  styles: SWATCH,
})
export class DishPage {
  /** From the URL, through withComponentInputBinding(). */
  readonly id = input.required<string>();
  protected readonly dish = computed(() => DISHES.find((dish) => dish.id === Number(this.id()))!);
}

export const DISH_ROUTES: Routes = [
  { path: '', component: DishMenu },
  { path: 'dish/:id', component: DishPage },
];

/** View transitions for every navigation, except the first one and for people who want less motion. */
export const dishTransitions = withViewTransitions({
  skipInitialTransition: true,
  onViewTransitionCreated: ({ transition }) => {
    const window = inject(DOCUMENT).defaultView;
    if (window?.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      transition.skipTransition();
    }
  },
});
