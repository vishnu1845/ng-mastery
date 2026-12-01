import { HttpErrorResponse, withInterceptors } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { demoHttp } from '../_shared/demo-server';
import { AppShell, errorInterceptor, swallowingInterceptor } from './error-interceptor';

/** One global error interceptor, and what the page itself still sees. */
@Component({
  selector: 'app-error-handling-demo',
  styleUrl: './error-handling-demo.scss',
  templateUrl: './error-handling-demo.html',
})
export default class ErrorHandlingDemo {
  protected readonly shell = new AppShell();
  private readonly shellProvider = { provide: AppShell, useValue: this.shell };
  private readonly rethrowing = demoHttp(
    [withInterceptors([errorInterceptor])],
    [this.shellProvider],
  );
  private readonly swallowing = demoHttp(
    [withInterceptors([swallowingInterceptor])],
    [this.shellProvider],
  );

  protected readonly statuses = [200, 401, 403, 404, 500];
  protected readonly pageSaw = signal<string | null>(null);

  protected load(status: number, swallow = false): void {
    const client = swallow ? this.swallowing : this.rethrowing;
    const url = status === 200 ? 'api/users' : `api/users?fail=${status}`;
    this.pageSaw.set('loading…');
    let got = 'complete only: no value, no error. The page waits forever';
    client.http.get<unknown[]>(url).subscribe({
      next: (users) => (got = `next: ${users.length} users`),
      error: (error: HttpErrorResponse) => {
        // THE PAGE'S OWN HANDLING: here, a friendly 404
        got = `error: ${error.status}${error.status === 404 ? ', shows "User not found"' : ''}`;
        this.pageSaw.set(got);
      },
      complete: () => this.pageSaw.set(got),
    });
  }

  protected reset(): void {
    this.shell.toasts.set([]);
    this.shell.url.set('/profile');
    this.pageSaw.set(null);
  }
}
