import { HttpContext, HttpContextToken, HttpInterceptorFn } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { mockApiInterceptor } from '@core/mock-api/mock-api-interceptor';
import { User } from '@core/mock-api/mock-data';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { localHttpClient } from '../_shared/http-tools';
import { CACHE, cacheInterceptor } from './cache-interceptor';

/** Requests carry a flag in their HttpContext; one interceptor reads it to decide what to do. */
@Component({
  imports: [CaseList],
  selector: 'app-http-context-demo',
  styleUrl: './http-context-demo.scss',
  templateUrl: './http-context-demo.html',
})
export default class HttpContextDemo {
  protected readonly fromServer = signal(0);
  protected readonly fromCache = signal(0);
  protected readonly last = signal<string | null>(null);

  // COUNTS WHAT REACHES THE (MOCK) SERVER
  private readonly countServerHits: HttpInterceptorFn = (req, next) => {
    this.fromServer.update((count) => count + 1);
    return next(req);
  };

  private readonly http = localHttpClient({
    interceptors: [
      cacheInterceptor(() => this.fromCache.update((count) => count + 1)),
      this.countServerHits,
      mockApiInterceptor,
    ],
  });

  protected load(cache: boolean): void {
    this.last.set('…');
    const context = cache ? new HttpContext().set(CACHE, true) : undefined;
    this.http.get<User[]>('api/users', { context }).subscribe((users) => {
      this.last.set(`${users.length} users`);
    });
  }

  protected readonly cases: Case[] = [
    {
      code: 'new HttpContext().get(CACHE)   // nothing set',
      run: () => `${new HttpContext().get(CACHE)}: the token's default`,
    },
    {
      code: 'new HttpContext().set(CACHE, true).get(CACHE)',
      run: () => `${new HttpContext().set(CACHE, true).get(CACHE)}`,
    },
    {
      code: 'const SAME_NAME = new HttpContextToken(() => false);\nnew HttpContext().set(CACHE, true).get(SAME_NAME)',
      run: () => {
        const SAME_NAME = new HttpContextToken(() => false);
        return `${new HttpContext().set(CACHE, true).get(SAME_NAME)}: tokens are matched by object, not by name`;
      },
    },
  ];
}
