import { TopicContent } from '@core/models/topic.model';
import { Actions, EffectSources, EffectsRunner, provideEffects } from '@ngrx/effects';
import { provideStore } from '@ngrx/store';
import { cartReducer } from './ngrx-actions-reducers/cart.reducer';
import { catalogFeature } from './ngrx-entity/products.adapter';
import { loadProducts, toastOnFailure } from './ngrx-effects/products.effects';
import { productsFeature } from './ngrx-effects/products.state';

const FOLDER = 'src/app/topics/38-state-management';

/** Each NgRx lesson gets its own store, created when its route opens. */
const cartStore = provideStore({ cart: cartReducer });

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'state-types': {
    component: () => import('./state-types/state-types-demo'),
    notes: () => import('./state-types/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/state-types/shop-page.ts`,
      `${FOLDER}/state-types/counters.ts`,
      `${FOLDER}/state-types/product-count.ts`,
    ],
  },
  'signal-service-store': {
    component: () => import('./signal-service-store/signal-service-store-demo'),
    notes: () => import('./signal-service-store/notes.md'),
    exercises: () => import('./signal-service-store/exercises.md'),
    factsTested: true,
    files: [
      `${FOLDER}/signal-service-store/cart-store.ts`,
      `${FOLDER}/signal-service-store/shop-parts.ts`,
      `${FOLDER}/signal-service-store/probes.ts`,
      `${FOLDER}/_shared/catalog.ts`,
    ],
  },
  'behavior-subject-store': {
    component: () => import('./behavior-subject-store/behavior-subject-store-demo'),
    notes: () => import('./behavior-subject-store/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/behavior-subject-store/rx-cart-store.ts`,
      `${FOLDER}/behavior-subject-store/rx-shop-parts.ts`,
      `${FOLDER}/behavior-subject-store/probes.ts`,
    ],
  },
  'ngrx-actions-reducers': {
    component: () => import('./ngrx-actions-reducers/ngrx-actions-reducers-demo'),
    notes: () => import('./ngrx-actions-reducers/notes.md'),
    factsTested: true,
    providers: [cartStore],
    files: [
      `${FOLDER}/ngrx-actions-reducers/cart.actions.ts`,
      `${FOLDER}/ngrx-actions-reducers/cart.reducer.ts`,
      `${FOLDER}/ngrx-actions-reducers/action-log.ts`,
      `${FOLDER}/lessons.ts`,
    ],
  },
  'ngrx-selectors': {
    component: () => import('./ngrx-selectors/ngrx-selectors-demo'),
    notes: () => import('./ngrx-selectors/notes.md'),
    factsTested: true,
    providers: [cartStore],
    files: [`${FOLDER}/ngrx-selectors/cart.feature.ts`],
  },
  'ngrx-effects': {
    component: () => import('./ngrx-effects/ngrx-effects-demo'),
    notes: () => import('./ngrx-effects/notes.md'),
    factsTested: true,
    providers: [
      provideStore({ [productsFeature.name]: productsFeature.reducer }),
      // providedIn: 'root' in NgRx; listed here so they use this route's Store (real apps use app.config.ts)
      Actions,
      EffectSources,
      EffectsRunner,
      provideEffects({ loadProducts, toastOnFailure }),
    ],
    files: [
      `${FOLDER}/ngrx-effects/products.effects.ts`,
      `${FOLDER}/ngrx-effects/products.state.ts`,
      `${FOLDER}/ngrx-effects/probes.ts`,
    ],
  },
  'ngrx-entity': {
    component: () => import('./ngrx-entity/ngrx-entity-demo'),
    notes: () => import('./ngrx-entity/notes.md'),
    factsTested: true,
    providers: [provideStore({ [catalogFeature.name]: catalogFeature.reducer })],
    files: [`${FOLDER}/ngrx-entity/products.adapter.ts`],
  },
  'ngrx-signal-store': {
    component: () => import('./ngrx-signal-store/ngrx-signal-store-demo'),
    notes: () => import('./ngrx-signal-store/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/ngrx-signal-store/cart.store.ts`, `${FOLDER}/ngrx-signal-store/probes.ts`],
  },
  facade: {
    component: () => import('./facade/facade-demo'),
    notes: () => import('./facade/notes.md'),
    factsTested: true,
    providers: [cartStore],
    files: [`${FOLDER}/facade/cart-facade.ts`, `${FOLDER}/facade/cart-widget.ts`],
  },
  choosing: {
    component: () => import('./choosing/choosing-demo'),
    notes: () => import('./choosing/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/choosing/state-picker.ts`],
  },
} satisfies TopicContent;
