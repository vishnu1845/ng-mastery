import { HttpContext, withInterceptors } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { demoHttp } from '../_shared/demo-server';
import { AppShell } from '../error-handling/error-interceptor';
import { Loader } from '../loader/loader';
import {
  errorToastInterceptor,
  loaderInterceptor,
  SKIP_ERROR_TOAST,
  SKIP_LOADER,
} from './context-tokens';

/** Two global interceptors, and requests that opt out of them with HttpContext. */
@Component({
  selector: 'app-skip-context-demo',
  styleUrl: './skip-context-demo.scss',
  templateUrl: './skip-context-demo.html',
})
export default class SkipContextDemo {
  protected readonly loader = new Loader();
  protected readonly shell = new AppShell();
  private readonly http = demoHttp(
    [withInterceptors([loaderInterceptor, errorToastInterceptor])],
    [
      { provide: Loader, useValue: this.loader },
      { provide: AppShell, useValue: this.shell },
    ],
  ).http;

  protected readonly spinnerSeen = signal<boolean | null>(null);
  protected readonly pageMessage = signal<string | null>(null);

  // LOADS: the spinner, or a quiet background refresh
  protected load(skipLoader: boolean): void {
    const context = new HttpContext().set(SKIP_LOADER, skipLoader);
    this.http.get('api/users?delay=800', { context }).subscribe();
    this.spinnerSeen.set(this.loader.visible()); // read right after the request started
  }

  // ERRORS: a global toast, or the page's own message
  protected save(skipToast: boolean): void {
    const context = new HttpContext().set(SKIP_ERROR_TOAST, skipToast);
    this.pageMessage.set(null);
    this.http.post('api/users?fail=422', { name: '' }, { context }).subscribe({
      error: () => {
        if (skipToast) this.pageMessage.set('Name is required (shown next to the field)');
      },
    });
  }

  protected reset(): void {
    this.shell.toasts.set([]);
    this.pageMessage.set(null);
    this.spinnerSeen.set(null);
  }
}
