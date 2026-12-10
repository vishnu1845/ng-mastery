import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, signal } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { ApiProduct, ProductsActions } from './products.state';

/** Load → HTTP → Load Success or Load Failure. A functional effect: no class needed. */
export const loadProducts = createEffect(
  (actions$ = inject(Actions), http = inject(HttpClient)) =>
    actions$.pipe(
      ofType(ProductsActions.load),
      // switchMap: a new Load cancels the request still running
      switchMap(({ url }) =>
        http.get<ApiProduct[]>(url).pipe(
          map((products) => ProductsActions.loadSuccess({ products })),
          // catchError INSIDE switchMap: the error becomes an action, the effect stays alive
          catchError((error: HttpErrorResponse) =>
            of(ProductsActions.loadFailure({ error: `${error.status} ${error.statusText}` })),
          ),
        ),
      ),
    ),
  { functional: true },
);

/** Messages written by the effect below, for the demo. */
export const toasts = signal<string[]>([]);

/** A side effect that dispatches nothing: { dispatch: false }. */
export const toastOnFailure = createEffect(
  (actions$ = inject(Actions)) =>
    actions$.pipe(
      ofType(ProductsActions.loadFailure),
      tap(({ error }) => toasts.update((list) => [...list, `Toast: ${error}`])),
    ),
  { functional: true, dispatch: false },
);
