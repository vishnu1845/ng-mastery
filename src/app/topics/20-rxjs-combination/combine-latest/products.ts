import { FormControl } from '@angular/forms';
import { combineLatest, map, Observable, startWith } from 'rxjs';

export interface Product {
  name: string;
  category: 'Books' | 'Electronics';
  price: number;
}

export const PRODUCTS: Product[] = [
  { name: 'Angular in Depth', category: 'Books', price: 899 },
  { name: 'RxJS Patterns', category: 'Books', price: 649 },
  { name: 'Clean Code', category: 'Books', price: 499 },
  { name: 'USB-C Hub', category: 'Electronics', price: 1499 },
  { name: 'Wireless Mouse', category: 'Electronics', price: 799 },
  { name: 'Noise-cancelling Headphones', category: 'Electronics', price: 5999 },
];

// THREE FILTERS, ONE LIST: recalculated whenever ANY filter changes
export function visibleProducts(
  category: FormControl<string>,
  sort: FormControl<string>,
  search: FormControl<string>,
): Observable<Product[]> {
  return combineLatest({
    // startWith: valueChanges doesn't emit the starting value (topic 19)
    category: category.valueChanges.pipe(startWith(category.value)),
    sort: sort.valueChanges.pipe(startWith(sort.value)),
    search: search.valueChanges.pipe(startWith(search.value)),
  }).pipe(
    map(({ category, sort, search }) =>
      PRODUCTS.filter((p) => category === 'All' || p.category === category)
        .filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase()))
        .sort((a, b) => (sort === 'low' ? a.price - b.price : b.price - a.price)),
    ),
  );
}
