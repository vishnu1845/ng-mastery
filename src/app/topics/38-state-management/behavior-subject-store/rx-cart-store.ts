import { Service } from '@angular/core';
import { BehaviorSubject, distinctUntilChanged, map, Observable } from 'rxjs';
import { addTo, CartLine, countOf, Product, totalOf } from '../_shared/catalog';

export interface CartState {
  lines: CartLine[];
  coupon: string | null;
}

/** The store as it was written before signals: a BehaviorSubject holds the state. */
@Service()
export class RxCartStore {
  // STATE: private, and it always has a current value
  private readonly state = new BehaviorSubject<CartState>({ lines: [], coupon: null });

  // READ: observables only (asObservable hides next())
  readonly state$ = this.state.asObservable();
  readonly items$ = this.select((state) => state.lines);
  readonly count$ = this.select((state) => countOf(state.lines));
  readonly total$ = this.select((state) => totalOf(state.lines));

  // WRITE: a new state object every time
  add(product: Product): void {
    this.setState({ lines: addTo(this.state.value.lines, product) });
  }

  remove(id: number): void {
    this.setState({ lines: this.state.value.lines.filter((line) => line.id !== id) });
  }

  applyCoupon(coupon: string): void {
    this.setState({ coupon });
  }

  /** map + distinctUntilChanged: emits only when the selected value really changes. */
  private select<T>(project: (state: CartState) => T): Observable<T> {
    return this.state.pipe(map(project), distinctUntilChanged());
  }

  private setState(change: Partial<CartState>): void {
    this.state.next({ ...this.state.value, ...change });
  }
}
