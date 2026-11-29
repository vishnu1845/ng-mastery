import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { User } from '@core/mock-api/mock-data';
import { catchError, map, Observable, of } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { settle } from '../_shared/http-tools';

/** What a user should read for each kind of failure. */
export function friendlyMessage(error: HttpErrorResponse): string {
  if (error.status === 0) return 'Cannot reach the server. Check your connection.';
  if (error.status === 401) return 'Your session has ended. Please log in again.';
  if (error.status === 404) return 'We could not find that.';
  if (error.status >= 500) return 'Something went wrong on our side. Please try again.';
  return 'The request failed.';
}

/** Five real ways a request fails, and what the HttpErrorResponse says about each. */
@Component({
  imports: [CaseList],
  selector: 'app-errors-demo',
  styleUrl: './errors-demo.scss',
  templateUrl: './errors-demo.html',
})
export default class ErrorsDemo {
  private readonly http = inject(HttpClient);

  protected readonly cases: Case[] = [
    {
      code: "http.get('demo-data/missing.json')          // the file is not there",
      run: () => this.inspect('demo-data/missing.json'),
    },
    {
      code: "http.get('api/users?fail=500')              // the server breaks",
      run: () => this.inspect('api/users?fail=500'),
    },
    {
      code: "http.get('http://localhost:59321/users')        // nothing is listening",
      run: () => this.inspect('http://localhost:59321/users'),
    },
    {
      code: "http.get('demo-data/not-json.txt')          // 200, but not JSON",
      run: () => this.inspect('demo-data/not-json.txt'),
    },
    {
      code: "http.get('demo-data/catalog.json', { timeout: 1 })",
      run: () => this.inspect('demo-data/catalog.json', 1),
    },
  ];

  private async inspect(url: string, timeout?: number): Promise<string> {
    const result = await settle(this.http.get(url, timeout ? { timeout } : {}));
    if (!(result instanceof HttpErrorResponse)) return 'no error';
    const error = result.error as unknown;
    const body =
      error instanceof Error || error instanceof DOMException
        ? `${error.name}`
        : typeof error === 'string'
          ? `text (${error.length} chars)`
          : JSON.stringify(error, (key, value) => (value instanceof Error ? value.name : value));
    return `status ${result.status}, ok ${result.ok}, error: ${body}, message: "${result.message}"`;
  }

  // HANDLING IT: one message per status, the page keeps working
  protected readonly message = signal<string | null>(null);
  protected readonly failures = [
    { label: 'Works', url: 'api/users' },
    { label: '401', url: 'api/users?fail=401' },
    { label: '404', url: 'api/users?fail=404' },
    { label: '500', url: 'api/users?fail=500' },
    { label: 'Offline', url: 'http://localhost:59321/users' },
  ];

  protected load(url: string): void {
    this.message.set('Loading…');
    this.loadUsers(url).subscribe((message) => this.message.set(message));
  }

  private loadUsers(url: string): Observable<string> {
    return this.http.get<User[]>(url).pipe(
      map((users) => `Loaded ${users.length} users.`),
      catchError((error: HttpErrorResponse) => of(friendlyMessage(error))),
    );
  }
}
