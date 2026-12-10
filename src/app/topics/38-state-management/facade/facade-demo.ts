import { Component, Provider, signal } from '@angular/core';
import { ActionsSubject, provideStore, Store } from '@ngrx/store';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inStoreApp, StoreApp } from '../_shared/store-app';
import { cartReducer } from '../ngrx-actions-reducers/cart.reducer';
import { CartSignalStore } from '../ngrx-signal-store/cart.store';
import { CartFacade, NgrxCartFacade, SignalCartFacade } from './cart-facade';
import { CartWidget, NgrxCart, SignalCart } from './cart-widget';

/** The widget's "3 items · $123.00" line. */
function summaryOf(host: HTMLElement): string {
  return host.querySelector('[data-testid=summary]')!.textContent!.trim();
}

/** Clicks Add Keyboard twice, Add Mouse once, and reads the widget. */
async function useWidget(app: StoreApp): Promise<string> {
  const widget = app.mount(CartWidget);
  const buttons = (widget.location.nativeElement as HTMLElement).querySelectorAll('button');
  buttons[0].click();
  buttons[0].click();
  buttons[1].click();
  await app.settle();
  return summaryOf(widget.location.nativeElement);
}

/** The two real stores behind the facade, each with what it needs. */
const BEHIND: Record<string, Provider[]> = {
  'NgRx Store': [{ provide: CartFacade, useClass: NgrxCartFacade }],
  SignalStore: [CartSignalStore, { provide: CartFacade, useClass: SignalCartFacade }],
};

/** A facade, measured. The live demo shows the same widget over two stores. */
@Component({
  imports: [CaseList, NgrxCart, SignalCart],
  selector: 'app-facade-demo',
  styleUrl: '../_shared/state-lesson.scss',
  templateUrl: './facade-demo.html',
})
export default class FacadeDemo {
  protected readonly cases: Case[] = [
    ...Object.entries(BEHIND).map(([name, providers]) => ({
      code: `CartWidget with ${name} behind CartFacade: Add Keyboard ×2, Add Mouse`,
      run: () => inStoreApp([provideStore({ cart: cartReducer }), ...providers], useWidget),
    })),
    {
      code: 'A test: CartWidget with { provide: CartFacade, useValue: fake } and NO store at all',
      run: () => {
        const fake: CartFacade = {
          items: signal([]),
          count: signal(7),
          total: signal(12345),
          add: () => undefined,
          clear: () => undefined,
        };
        return inStoreApp([{ provide: CartFacade, useValue: fake }], (app) => {
          const widget = app.mount(CartWidget);
          const store = app.appRef.injector.get(Store, null);
          return `the widget shows "${summaryOf(widget.location.nativeElement)}" · Store in the app: ${store === null ? 'none' : 'yes'}`;
        });
      },
    },
    {
      code: 'NgrxCartFacade.add(Keyboard): what reaches the store?',
      run: () =>
        inStoreApp(
          [provideStore({ cart: cartReducer }), { provide: CartFacade, useClass: NgrxCartFacade }],
          (app) => {
            const types: string[] = [];
            app.get(ActionsSubject).subscribe((action) => types.push(action.type));
            app.get(CartFacade).add({ id: 1, name: 'Keyboard', price: 4900 });
            return `the component called add() · the store got: ${types.at(-1)}`;
          },
        ),
    },
  ];
}
