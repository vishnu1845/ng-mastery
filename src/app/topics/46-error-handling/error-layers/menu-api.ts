import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import { messageFor } from './http-errors';

interface Product {
  id: number;
  name: string;
}

/** LAYER 2, the service: turns a failure into a safe value plus a message the page can show. */
@Injectable({ providedIn: 'root' })
export class MenuApi {
  private readonly http = inject(HttpClient);
  /** The last failure, in words for people. Empty when the last call worked. */
  readonly problem = signal('');

  dish(url: string): Observable<string> {
    return this.http.get<Product>(url).pipe(
      map((product) => {
        this.problem.set('');
        return product.name;
      }),
      catchError((error: HttpErrorResponse) => {
        this.problem.set(messageFor(error));
        return of('(nothing)');
      }),
    );
  }
}
