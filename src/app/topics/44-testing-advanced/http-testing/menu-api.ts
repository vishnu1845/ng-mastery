import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MenuItem } from '../component-test/order-card';

/** Loads the menu over HTTP. Tests answer its requests with HttpTestingController. */
@Injectable({ providedIn: 'root' })
export class MenuApi {
  private readonly http = inject(HttpClient);

  menu(page = 1): Observable<MenuItem[]> {
    return this.http.get<MenuItem[]>('/api/menu', { params: { page } });
  }

  addItem(item: MenuItem): Observable<MenuItem> {
    return this.http.post<MenuItem>('/api/menu', item);
  }
}
