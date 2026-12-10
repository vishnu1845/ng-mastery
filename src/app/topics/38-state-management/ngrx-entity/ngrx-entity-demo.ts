import { JsonPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { provideStore, Store } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { CATALOG, KEYBOARD, money, MONITOR, MOUSE } from '../_shared/catalog';
import { inStoreApp } from '../_shared/store-app';
import { adapter, CatalogActions, catalogFeature } from './products.adapter';

/** Runs a store with only the catalog feature. */
function withCatalog<R>(run: (store: Store) => R): Promise<R> {
  return inStoreApp([provideStore({ [catalogFeature.name]: catalogFeature.reducer })], (app) =>
    run(app.get(Store)),
  );
}

/** @ngrx/entity, measured. The live demo uses the store this lesson's route provides. */
@Component({
  imports: [CaseList, JsonPipe],
  selector: 'app-ngrx-entity-demo',
  styleUrl: '../_shared/state-lesson.scss',
  templateUrl: './ngrx-entity-demo.html',
})
export default class NgrxEntityDemo {
  private readonly store = inject(Store);

  // LIVE
  protected readonly state = this.store.selectSignal(catalogFeature.selectCatalogState);
  protected readonly all = this.store.selectSignal(catalogFeature.selectAll);
  protected readonly products = CATALOG;
  protected readonly money = money;

  protected add(index: number): void {
    this.store.dispatch(CatalogActions.addProduct({ product: CATALOG[index] }));
  }

  protected cheaper(id: number, price: number): void {
    this.store.dispatch(CatalogActions.changePrice({ id, price: Math.round(price * 0.9) }));
  }

  protected remove(id: number): void {
    this.store.dispatch(CatalogActions.removeProduct({ id }));
  }

  protected readonly cases: Case[] = [
    {
      code: 'adapter.getInitialState({ selectedId: null }): the shape of the state',
      run: () => JSON.stringify(adapter.getInitialState({ selectedId: null })),
    },
    {
      code: 'addOne(Monitor), addOne(Keyboard), addOne(Mouse) with sortComparer by name',
      run: () =>
        withCatalog((store) => {
          for (const product of [MONITOR, KEYBOARD, MOUSE])
            store.dispatch(CatalogActions.addProduct({ product }));
          const state = store.selectSignal(catalogFeature.selectCatalogState)();
          return `ids: [${state.ids.join(', ')}] · entities keys: [${Object.keys(state.entities).join(', ')}]`;
        }),
    },
    {
      code: 'addOne(Keyboard), then addOne({ ...Keyboard, name: "Keyboard Pro" }): the same id again',
      run: () =>
        withCatalog((store) => {
          const before = store.selectSignal(catalogFeature.selectCatalogState);
          store.dispatch(CatalogActions.addProduct({ product: KEYBOARD }));
          const first = before();
          store.dispatch(
            CatalogActions.addProduct({ product: { ...KEYBOARD, name: 'Keyboard Pro' } }),
          );
          return `name: "${before().entities[1]!.name}" · total: ${before().ids.length} · same state object: ${before() === first}`;
        }),
    },
    {
      code: 'upsertOne({ ...Keyboard, name: "Keyboard Pro" }) on the same id',
      run: () =>
        withCatalog((store) => {
          store.dispatch(CatalogActions.addProduct({ product: KEYBOARD }));
          store.dispatch(
            CatalogActions.upsertProduct({ product: { ...KEYBOARD, name: 'Keyboard Pro' } }),
          );
          const state = store.selectSignal(catalogFeature.selectCatalogState)();
          return `name: "${state.entities[1]!.name}" · total: ${state.ids.length}`;
        }),
    },
    {
      code: 'Add 3 products, then updateOne({ id: 2, changes: { price: 1999 } }): which objects are new?',
      run: () =>
        withCatalog((store) => {
          for (const product of CATALOG) store.dispatch(CatalogActions.addProduct({ product }));
          const read = store.selectSignal(catalogFeature.selectCatalogState);
          const before = read();
          store.dispatch(CatalogActions.changePrice({ id: 2, price: 1999 }));
          const after = read();
          const changed = CATALOG.filter(({ id }) => after.entities[id] !== before.entities[id]);
          return `new objects: ${changed.map((product) => product.name).join(', ')} · ids array reused: ${after.ids === before.ids}`;
        }),
    },
    {
      code: 'adapter.getSelectors(): selectAll and selectTotal after removeOne(3)',
      run: () =>
        withCatalog((store) => {
          for (const product of CATALOG) store.dispatch(CatalogActions.addProduct({ product }));
          store.dispatch(CatalogActions.removeProduct({ id: 3 }));
          const all = store.selectSignal(catalogFeature.selectAll)();
          const total = store.selectSignal(catalogFeature.selectTotal)();
          return `selectAll: [${all.map((product) => product.name).join(', ')}] · selectTotal: ${total}`;
        }),
    },
    {
      code: 'provideStoreDevtools({ maxAge: 25 }) in a browser WITHOUT the Redux DevTools extension',
      run: () =>
        inStoreApp(
          [
            provideStore({ [catalogFeature.name]: catalogFeature.reducer }),
            provideStoreDevtools({ maxAge: 25 }),
          ],
          (app) => {
            const store = app.get(Store);
            store.dispatch(CatalogActions.addProduct({ product: KEYBOARD }));
            const extension =
              '__REDUX_DEVTOOLS_EXTENSION__' in window ? 'installed' : 'not installed';
            return `extension: ${extension} · the store still works: selectTotal ${store.selectSignal(catalogFeature.selectTotal)()}`;
          },
        ),
    },
    {
      code: 'provideStoreDevtools({ maxAge: 1 })',
      run: () =>
        inStoreApp(
          [
            provideStore({ [catalogFeature.name]: catalogFeature.reducer }),
            provideStoreDevtools({ maxAge: 1 }),
          ],
          (app) => {
            app.get(Store);
            return 'no error';
          },
        ).catch((error: Error) => `throws: ${error.message}`),
    },
  ];
}
