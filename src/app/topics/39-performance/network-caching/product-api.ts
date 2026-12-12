import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { CACHE } from './cache-interceptor';

export interface Product {
  id: number;
  name: string;
  price: number;
}

export const PRODUCTS_URL = 'api/products?page=1&limit=3&delay=0';

/** Every call is a new request. */
@Injectable()
export class ProductApi {
  private readonly http = inject(HttpClient);

  list(url = PRODUCTS_URL, cache = true): Observable<Product[]> {
    return this.http.get<Product[]>(url, { context: new HttpContext().set(CACHE, cache) });
  }
}

/** One request, shared: every subscriber gets the same response, replayed. */
@Injectable()
export class SharedProductApi {
  private readonly http = inject(HttpClient);
  readonly products$ = this.http.get<Product[]>(PRODUCTS_URL).pipe(shareReplay(1));
}
