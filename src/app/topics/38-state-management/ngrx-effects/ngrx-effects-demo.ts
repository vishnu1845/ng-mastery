import { Component, ErrorHandler, inject } from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import { ActionsSubject, provideStore, Store } from '@ngrx/store';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { money } from '../_shared/catalog';
import { inStoreApp, plural, StoreApp } from '../_shared/store-app';
import { ActionLog } from '../ngrx-actions-reducers/action-log';
import { loadProducts, toastOnFailure, toasts } from './products.effects';
import { loadWithoutCatch } from './probes';
import { ProductsActions, productsFeature } from './products.state';

const OK = 'api/products?page=1&limit=3&delay=300';
const BROKEN = 'api/products?fail=500&delay=0';

/** Runs a store with these effects, with a log of every action type (the first is the last one before the case). */
function withEffects<R>(
  effects: Parameters<typeof provideEffects>[0],
  run: (app: StoreApp, log: string[]) => R | Promise<R>,
  errors: unknown[] = [],
): Promise<R> {
  return inStoreApp(
    [
      provideStore({ [productsFeature.name]: productsFeature.reducer }),
      provideEffects(effects),
      { provide: ErrorHandler, useValue: { handleError: (error: unknown) => errors.push(error) } },
    ],
    (app) => {
      const log: string[] = [];
      app.get(ActionsSubject).subscribe((action) => log.push(action.type));
      return run(app, log);
    },
  );
}

/** Effects, measured. The live demo uses the store and effects this lesson's route provides. */
@Component({
  imports: [CaseList, ActionLog],
  selector: 'app-ngrx-effects-demo',
  styleUrl: '../_shared/state-lesson.scss',
  templateUrl: './ngrx-effects-demo.html',
})
export default class NgrxEffectsDemo {
  private readonly store = inject(Store);

  // LIVE
  protected readonly state = this.store.selectSignal(productsFeature.selectProductsState);
  protected readonly toasts = toasts;
  protected readonly money = money;

  protected load(url: string): void {
    this.store.dispatch(ProductsActions.load({ url }));
  }

  protected readonly urls = { ok: OK, broken: BROKEN };

  protected readonly cases: Case[] = [
    {
      code: 'provideEffects({ loadProducts }): start the app, then dispatch(load())',
      run: () =>
        withEffects({ loadProducts }, async (app, log) => {
          app.get(Store).dispatch(ProductsActions.load({ url: OK }));
          await app.settle();
          return log.join(' → ');
        }),
    },
    {
      code: 'switchMap: dispatch(load()) twice in a row',
      run: () =>
        withEffects({ loadProducts }, async (app, log) => {
          const store = app.get(Store);
          store.dispatch(ProductsActions.load({ url: OK }));
          store.dispatch(ProductsActions.load({ url: OK }));
          await app.settle();
          const done = log.filter((type) => type === ProductsActions.loadSuccess.type).length;
          return `${plural(app.requests.length, 'request')} sent · ${plural(done, 'Load Success')} (the first request was cancelled)`;
        }),
    },
    {
      code: 'catchError inside switchMap: load(broken URL), then load(good URL)',
      run: () =>
        withEffects({ loadProducts, toastOnFailure }, async (app, log) => {
          toasts.set([]);
          const store = app.get(Store);
          store.dispatch(ProductsActions.load({ url: BROKEN }));
          await app.settle();
          store.dispatch(ProductsActions.load({ url: OK }));
          await app.settle();
          const products = store.selectSignal(productsFeature.selectProducts)();
          return `${log.slice(1).join(' → ')} · ${products.length} products`;
        }),
    },
    {
      code: '{ dispatch: false }: what did toastOnFailure add to the action log?',
      run: () =>
        withEffects({ loadProducts, toastOnFailure }, async (app, log) => {
          toasts.set([]);
          app.get(Store).dispatch(ProductsActions.load({ url: BROKEN }));
          await app.settle();
          return `actions: ${log.slice(1).join(' → ')} · it wrote "${toasts()[0]}" and dispatched nothing`;
        }),
    },
    {
      code: 'No catchError: load(broken URL) 12 times, then load(good URL)',
      run: () => {
        const errors: unknown[] = [];
        return withEffects(
          { loadWithoutCatch },
          async (app, log) => {
            const store = app.get(Store);
            for (let i = 0; i < 12; i++) {
              store.dispatch(ProductsActions.load({ url: BROKEN }));
              await app.settle();
            }
            store.dispatch(ProductsActions.load({ url: OK }));
            await app.settle();
            const done = log.includes(ProductsActions.loadSuccess.type);
            return `${plural(errors.length, 'error')} reached the ErrorHandler · ${plural(app.requests.length, 'request')} · the good load: ${done ? 'Load Success' : 'nothing (the effect is dead)'}`;
          },
          errors,
        );
      },
    },
  ];
}
