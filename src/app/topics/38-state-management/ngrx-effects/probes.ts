import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap } from 'rxjs';
import { ApiProduct, ProductsActions } from './products.state';

/** ❌ The same effect with no catchError: an HTTP error reaches the effect itself. */
export const loadWithoutCatch = createEffect(
  (actions$ = inject(Actions), http = inject(HttpClient)) =>
    actions$.pipe(
      ofType(ProductsActions.load),
      switchMap(({ url }) =>
        http
          .get<ApiProduct[]>(url)
          .pipe(map((products) => ProductsActions.loadSuccess({ products }))),
      ),
    ),
  { functional: true },
);
