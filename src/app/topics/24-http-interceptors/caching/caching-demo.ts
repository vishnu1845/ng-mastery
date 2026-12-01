import { withInterceptors } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { User } from '@core/mock-api/mock-data';
import { firstValueFrom } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { demoHttp } from '../_shared/demo-server';
import { CACHE_TTL_MS, cacheInterceptor, HttpCache } from './cache-interceptor';

/** Load the users again and again: how many requests reach the server? */
@Component({
  imports: [CaseList],
  selector: 'app-caching-demo',
  styleUrl: './caching-demo.scss',
  templateUrl: './caching-demo.html',
})
export default class CachingDemo {
  private readonly client = demoHttp([withInterceptors([cacheInterceptor])], [HttpCache]);
  protected readonly server = this.client.server;
  private readonly cache = this.client.injector.get(HttpCache);
  protected readonly cacheHits = signal(0);
  protected readonly last = signal<string | null>(null);

  protected load(): void {
    this.last.set('…');
    this.client.http.get<User[]>('api/users').subscribe((users) => {
      this.cacheHits.set(this.cache.hits);
      this.last.set(`${users.length} users`);
    });
  }

  protected add(): void {
    this.last.set('…');
    this.client.http
      .post<User>('api/users', { name: 'Gaara Sabaku', city: 'Pune' })
      .subscribe((user) => this.last.set(`added user ${user.id}`));
  }

  // A SHORT TTL: does an old entry still count?
  private readonly shortLived = demoHttp(
    [withInterceptors([cacheInterceptor])],
    [HttpCache, { provide: CACHE_TTL_MS, useValue: 300 }],
  );

  protected readonly cases: Case[] = [
    {
      code: '// TTL 300 ms: load, wait 500 ms, load again',
      run: async () => {
        const before = this.shortLived.server.hits();
        await firstValueFrom(this.shortLived.http.get('api/posts?delay=50'));
        await new Promise((resolve) => setTimeout(resolve, 500));
        await firstValueFrom(this.shortLived.http.get('api/posts?delay=50'));
        return `the server saw ${this.shortLived.server.hits() - before} requests: the entry was too old`;
      },
    },
  ];
}
