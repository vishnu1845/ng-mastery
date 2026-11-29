import { HttpClient } from '@angular/common/http';
import { inject, InjectionToken, Service } from '@angular/core';
import { User } from '@core/mock-api/mock-data';
import { Observable } from 'rxjs';

// THE BASE URL: one token, set once per environment (topic 03) or per test
export const API_URL = new InjectionToken<string>('API_URL', { factory: () => 'api' });

/** Every users request in one place. Components never see a URL. */
@Service()
export class UsersApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${inject(API_URL)}/users`;

  list(city?: string): Observable<User[]> {
    return this.http.get<User[]>(this.baseUrl, { params: city ? { q: city } : {} });
  }

  get(id: number): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/${id}`);
  }

  create(user: Omit<User, 'id'>): Observable<User> {
    return this.http.post<User>(this.baseUrl, user);
  }

  update(id: number, changes: Partial<User>): Observable<User> {
    return this.http.patch<User>(`${this.baseUrl}/${id}`, changes);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
